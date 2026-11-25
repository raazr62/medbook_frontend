/** Which days and shifts a clinic can be booked, from its saved availability. */
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getBookedSlots } from "./clinicApi";
import type { Shift } from "./clinicPortalApi";

export const SHIFTS: Shift[] = ["morning", "afternoon", "evening"];

/** Months after the current one that can be shown; the API covers one year. */
export const MAX_MONTHS_AHEAD = 11;

/** "2026-11-24" in the visitor's own time zone. */
export const dateKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

export const fromDateKey = (key: string) => new Date(`${key}T00:00:00`);

/** First day of the month `offset` months from now. */
export const monthFromNow = (offset: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1);
};

/** Months from now to the month of a date; negative for the past. */
export const monthsUntil = (key: string) => {
  const now = new Date();
  const date = fromDateKey(key);
  return (date.getFullYear() - now.getFullYear()) * 12 + date.getMonth() - now.getMonth();
};

/** Clinics need two days' notice (apps/appoinment/limits.py); the API decides by the hour. */
export const firstBookableDay = () => {
  const now = new Date();
  return dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2));
};

export const useOpenShifts = (clinicId?: number) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["booked-slots", clinicId],
    queryFn: () => getBookedSlots(clinicId!),
    enabled: clinicId !== undefined,
  });

  const shiftsOn = useMemo(() => {
    const today = new Date();
    const first = dateKey(today);
    const last = dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 364));
    const unavailable = new Set(data?.booked_slots.map((slot) => `${slot.treatment_date} ${slot.shift}`));
    /** The shifts that can still be booked that day; none while the answer is unknown. */
    return (key: string) =>
      !data || key < first || key > last ? [] : SHIFTS.filter((shift) => !unavailable.has(`${key} ${shift}`));
  }, [data]);

  return { isLoading, isError, refetch, shiftsOn, times: data?.shift_times ?? {}, rules: data?.rules };
};

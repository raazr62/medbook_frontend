import { useTranslation } from "react-i18next";
import type { Booking, Session } from "../../lib/bookingApi";
import { formatMoney } from "../../lib/money";
import { tabOf, type BookingTabId } from "./bookingModel";

const KNOWN_TREATMENTS = ["HD", "HDF"] as const;
const KNOWN_SHIFTS = ["morning", "afternoon", "evening"] as const;

const isOneOf = <T extends string>(list: readonly T[], value: string): value is T =>
  (list as readonly string[]).includes(value);

const byDate = (sessions: Session[]) => [...sessions].sort((a, b) => a.treatment_date.localeCompare(b.treatment_date));

/** Booking text in the current language: labels, dates, money. */
export const useBookingText = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const notAvailable = t("common.notAvailable");

  const formatDate = (iso: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) => {
    const date = new Date(`${iso}T00:00:00`);
    return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString(locale, options);
  };

  /** A moment, in the visitor's own time. */
  const formatMoment = (iso: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

  /** "Dec 1, 2026", or a range: "Dec 1 – Dec 5, 2026" / "Dec 30, 2026 – Jan 2, 2027". */
  const dates = (days: string[]) => {
    const sorted = [...days].sort();
    if (sorted.length === 0) return notAvailable;
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    if (first === last) return formatDate(first);
    const sameYear = first.slice(0, 4) === last.slice(0, 4);
    return `${formatDate(first, { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) })} – ${formatDate(last)}`;
  };

  const treatment = (code: string) =>
    isOneOf(KNOWN_TREATMENTS, code) ? t(`account.bookings.treatments.${code}`) : code || notAvailable;

  const shiftName = (shift: string) => (isOneOf(KNOWN_SHIFTS, shift) ? t(`account.bookings.shifts.${shift}`) : shift);

  /** "Morning (08:00–12:00)" */
  const shift = ({ shift: name, start_time, end_time }: Omit<Session, "treatment_date">) =>
    start_time && end_time ? t("booking.shiftTime", { shift: shiftName(name), start: start_time, end: end_time }) : shiftName(name);

  const shifts = (sessions: Session[]) => [...new Set(sessions.map(shift))].join(", ") || notAvailable;

  const money = (amount: string | number | undefined) => formatMoney(Number(amount) || 0, locale);

  /** "Cancelled by you: Travel plans changed. My flight moved"; empty for other bookings. */
  const cancelled = ({ status, cancel_kind: kind, cancel_code: code, cancel_reason: words }: Booking, viewer: "patient" | "clinic") => {
    if (status !== "cancelled") return "";
    const by = kind && t(viewer === "patient" ? `account.bookings.cancelKinds.${kind}` : `clinic.bookings.cancelKinds.${kind}`);
    const reason = code && code !== "other" ? t(`booking.cancel.codes.${code}`) : "";
    return [by, [reason, words].filter(Boolean).join(". ")].filter(Boolean).join(": ");
  };

  return {
    t,
    locale,
    cancelled,
    tabLabel: (id: BookingTabId) => t(`account.bookings.tabs.${id}.label`),
    tabEmpty: (id: BookingTabId) => ({
      title: t(`account.bookings.tabs.${id}.emptyTitle`),
      text: t(`account.bookings.tabs.${id}.emptyText`),
    }),
    formatDate,
    formatMoment,
    dates,
    treatment,
    shift,
    shifts,
    /** One line per session, in order: "Monday, December 7, 2026 · Morning (08:00–12:00)" */
    sessionLines: (sessions: Session[]) =>
      byDate(sessions).map((session) => ({
        key: session.treatment_date + session.shift,
        date: formatDate(session.treatment_date, { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
        shift: shift(session),
      })),
    money,
    /** All the display text for one booking card or print. */
    details: (booking: Booking) => ({
      clinicName: booking.clinic_name || notAvailable,
      location: booking.clinic_location || notAvailable,
      number: booking.formatted_booking_id,
      treatmentType: treatment(booking.treatment_type?.treatment_type ?? ""),
      treatmentDates: dates(booking.schedules.map((session) => session.treatment_date)),
      selectedShift: shifts(booking.schedules),
      amount: money(booking.total_price),
      badge: t(`account.bookings.tabs.${tabOf(booking).id}.badge`),
    }),
  };
};

export type BookingDetails = ReturnType<ReturnType<typeof useBookingText>["details"]>;

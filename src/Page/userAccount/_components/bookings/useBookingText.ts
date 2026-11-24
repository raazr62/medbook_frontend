import { useTranslation } from "react-i18next";
import type { Booking, BookingTabId } from "./bookingModel";

const KNOWN_TREATMENTS = ["HD", "HDF"] as const;
const KNOWN_SHIFTS = ["morning", "afternoon", "evening"] as const;

const isOneOf = <T extends string>(list: readonly T[], value: string): value is T =>
  (list as readonly string[]).includes(value);

const toDate = (iso: string) => new Date(`${iso}T00:00:00`);

/** Booking text in the current language: labels, dates, money. */
export const useBookingText = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const notAvailable = t("common.notAvailable");

  const formatDate = (iso: string, withYear = true) => {
    const date = toDate(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      ...(withYear ? { year: "numeric" } : {}),
    });
  };

  /** "Dec 1, 2026", or a range: "Dec 1 – Dec 5, 2026" / "Dec 30, 2026 – Jan 2, 2027". */
  const treatmentDates = (dates: string[]) => {
    if (dates.length === 0) return notAvailable;
    const first = dates[0];
    const last = dates[dates.length - 1];
    if (first === last) return formatDate(first);
    const sameYear = first.slice(0, 4) === last.slice(0, 4);
    return `${formatDate(first, !sameYear)} – ${formatDate(last)}`;
  };

  const treatmentType = (code: string) =>
    isOneOf(KNOWN_TREATMENTS, code) ? t(`account.bookings.treatments.${code}`) : code || notAvailable;

  const shifts = (values: string[]) =>
    values.length
      ? values.map((s) => (isOneOf(KNOWN_SHIFTS, s) ? t(`account.bookings.shifts.${s}`) : s)).join(", ")
      : notAvailable;

  const money = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(amount);

  return {
    t,
    tabLabel: (id: BookingTabId) => t(`account.bookings.tabs.${id}.label`),
    tabBadge: (id: BookingTabId) => t(`account.bookings.tabs.${id}.badge`),
    tabEmpty: (id: BookingTabId) => ({
      title: t(`account.bookings.tabs.${id}.emptyTitle`),
      text: t(`account.bookings.tabs.${id}.emptyText`),
    }),
    formatDate,
    dates: treatmentDates,
    treatment: treatmentType,
    shiftNames: shifts,
    money,
    /** All the display text for one booking card / receipt. */
    details: (booking: Booking) => ({
      clinicName: booking.clinicName || notAvailable,
      location: booking.location || notAvailable,
      treatmentType: treatmentType(booking.treatmentType),
      treatmentDates: treatmentDates(booking.dates),
      selectedShift: shifts(booking.shifts),
      amount: money(booking.amount),
      badge: t(`account.bookings.tabs.${booking.tab}.badge`),
    }),
  };
};

export type BookingDetails = ReturnType<ReturnType<typeof useBookingText>["details"]>;

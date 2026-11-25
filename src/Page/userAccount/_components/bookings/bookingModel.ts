import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Inbox,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { AppointmentListItem } from "../../../../lib/clinicApi";
import type { OwnReview } from "../../../../lib/reviewApi";

export type BookingTabId = "requests" | "accepted" | "completed" | "cancelled" | "incomplete";

/** Raw booking data; text is formatted for the current language by useBookingText. */
export type Booking = {
  id: string;
  clinicId: number | null;
  clinicName: string;
  location: string;
  tab: BookingTabId;
  bookingId: string;
  amount: number;
  treatmentType: string;
  /** ISO dates, sorted. */
  dates: string[];
  shifts: string[];
  canReview: boolean;
  review: OwnReview | null;
};

type BookingTab = {
  id: BookingTabId;
  icon: LucideIcon;
  /** Backend appointment statuses shown in this tab. */
  statuses: string[];
  badgeClass: string;
};

/** Tab order, icons, statuses and colours. Labels and texts: account.bookings.tabs.<id> */
export const BOOKING_TABS: BookingTab[] = [
  { id: "requests", icon: Inbox, statuses: ["pending"], badgeClass: "bg-amber-50 text-amber-700 ring-amber-200" },
  { id: "accepted", icon: CalendarCheck, statuses: ["confirmed", "confirm", "accepted"], badgeClass: "bg-sky-50 text-sky-700 ring-sky-200" },
  { id: "completed", icon: CheckCircle2, statuses: ["completed"], badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  { id: "cancelled", icon: XCircle, statuses: ["cancelled", "canceled", "rejected"], badgeClass: "bg-rose-50 text-rose-700 ring-rose-200" },
  // Anything not matched above (e.g. unpaid or unfinished).
  { id: "incomplete", icon: AlertCircle, statuses: [], badgeClass: "bg-gray-100 text-gray-600 ring-gray-200" },
];

export const tabById = (id: BookingTabId) => BOOKING_TABS.find((tab) => tab.id === id)!;

export const tabForStatus = (status: string): BookingTabId => {
  const normalized = (status || "").toLowerCase().trim();
  return BOOKING_TABS.find((tab) => tab.statuses.includes(normalized))?.id ?? "incomplete";
};

/** Open the tab the patient most likely wants: active bookings first. */
export const defaultTab = (counts: Record<BookingTabId, number>): BookingTabId =>
  (["accepted", "requests", "completed", "incomplete", "cancelled"] as BookingTabId[]).find(
    (id) => counts[id] > 0
  ) ?? "accepted";

export const mapAppointmentToBooking = (appointment: AppointmentListItem): Booking => {
  const schedules = appointment.schedules ?? [];
  return {
    id: String(appointment.id),
    clinicId: appointment.clinic,
    clinicName: appointment.clinic_name ?? "",
    location: appointment.clinic_location,
    tab: tabForStatus(appointment.status),
    bookingId: appointment.appointment_id,
    amount: Number(appointment.total_price) || 0,
    treatmentType: appointment.treatment_type?.treatment_type ?? "",
    dates: schedules.map((s) => s.treatment_date).filter(Boolean).sort(),
    shifts: Array.from(new Set(schedules.map((s) => s.shift).filter(Boolean))),
    canReview: appointment.can_review,
    review: appointment.my_review,
  };
};

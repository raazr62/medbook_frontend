import { CalendarCheck, CheckCircle2, Inbox, XCircle, type LucideIcon } from "lucide-react";
import type { Booking, BookingStatus } from "../../lib/bookingApi";

export type BookingTabId = "requests" | "accepted" | "completed" | "cancelled";

type BookingTab = { id: BookingTabId; icon: LucideIcon; status: BookingStatus; badgeClass: string };

/** Tab order, icons and colours. Labels and texts: account.bookings.tabs.<id> */
export const BOOKING_TABS: BookingTab[] = [
  { id: "requests", icon: Inbox, status: "pending", badgeClass: "bg-amber-50 text-amber-700 ring-amber-200" },
  { id: "accepted", icon: CalendarCheck, status: "confirmed", badgeClass: "bg-sky-50 text-sky-700 ring-sky-200" },
  { id: "completed", icon: CheckCircle2, status: "completed", badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  { id: "cancelled", icon: XCircle, status: "cancelled", badgeClass: "bg-rose-50 text-rose-700 ring-rose-200" },
];

export const tabOf = ({ status }: Pick<Booking, "status">) => BOOKING_TABS.find((tab) => tab.status === status)!;

export const tabById = (id: BookingTabId) => BOOKING_TABS.find((tab) => tab.id === id)!;

/** Open the tab the patient most likely wants: active bookings first. */
export const defaultTab = (counts: Record<BookingTabId, number>): BookingTabId =>
  (["accepted", "requests", "completed", "cancelled"] as const).find((id) => counts[id] > 0) ?? "accepted";

/** Days with a booking that still counts. */
export const bookedDays = (bookings: Booking[] = []) =>
  new Set(bookings.filter(({ status }) => status !== "cancelled").flatMap((booking) => booking.schedules.map((s) => s.treatment_date)));

export const needsIsolation = ({ health_status: health }: Pick<Booking, "health_status">) =>
  Boolean(health?.hivpositive || health?.hvbpositive || health?.hcvpositive);

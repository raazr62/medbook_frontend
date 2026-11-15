import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Inbox,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { AppointmentListItem } from "../../../../lib/clinicApi";

export type BookingTabId = "requests" | "accepted" | "completed" | "cancelled" | "incomplete";

export type Booking = {
  id: string;
  clinicId: number;
  clinicName: string;
  tab: BookingTabId;
  bookingId: string;
  amount: number;
  treatmentType: string;
  treatmentDates: string;
  selectedShift: string;
  location: string;
};

type BookingTab = {
  id: BookingTabId;
  label: string;
  /** Short name for the status badge on a card. */
  badge: string;
  icon: LucideIcon;
  /** Backend appointment statuses shown in this tab. */
  statuses: string[];
  badgeClass: string;
  empty: { title: string; text: string };
};

/** Every tab in one place: label, icon, which statuses it holds, colours, empty text. */
export const BOOKING_TABS: BookingTab[] = [
  {
    id: "requests",
    label: "Booking Requests",
    badge: "Awaiting clinic",
    icon: Inbox,
    statuses: ["pending"],
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
    empty: {
      title: "You have no open booking requests.",
      text: "Requests you send to a clinic wait here until the clinic confirms them.",
    },
  },
  {
    id: "accepted",
    label: "Accepted Bookings",
    badge: "Accepted",
    icon: CalendarCheck,
    statuses: ["confirmed", "confirm", "accepted"],
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-200",
    empty: {
      title: "There are currently no active bookings.",
      text: "Start searching for your next destination.",
    },
  },
  {
    id: "completed",
    label: "Completed Bookings",
    badge: "Completed",
    icon: CheckCircle2,
    statuses: ["completed"],
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    empty: {
      title: "No completed treatments yet.",
      text: "Once a treatment is finished you can download the receipt and review the clinic here.",
    },
  },
  {
    id: "cancelled",
    label: "Cancelled Bookings",
    badge: "Cancelled",
    icon: XCircle,
    statuses: ["cancelled", "canceled", "rejected"],
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-200",
    empty: {
      title: "No cancelled bookings.",
      text: "Bookings that you or a clinic cancel will be listed here.",
    },
  },
  {
    id: "incomplete",
    label: "Incomplete Bookings",
    badge: "Incomplete",
    icon: AlertCircle,
    statuses: [], // anything not matched above (e.g. unpaid or unfinished)
    badgeClass: "bg-gray-100 text-gray-600 ring-gray-200",
    empty: {
      title: "No unfinished bookings.",
      text: "If you leave a booking before it is submitted, you can pick it up again here.",
    },
  },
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

// Formatting

const formatTreatmentType = (type: string) => {
  if (type === "HD") return "Dialysis HD";
  if (type === "HDF") return "Dialysis HDF";
  return type || "Not available";
};

export const formatDate = (value: string, withYear = true) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  });
};

/** "Dec 1, 2026", or a range: "Dec 1 – Dec 5, 2026" / "Dec 30, 2026 – Jan 2, 2027". */
const formatTreatmentDates = (schedules: AppointmentListItem["schedules"]) => {
  if (schedules.length === 0) return "Not available";
  const dates = schedules.map((s) => s.treatment_date).sort();
  const first = dates[0];
  const last = dates[dates.length - 1];
  if (first === last) return formatDate(first);
  const sameYear = first.slice(0, 4) === last.slice(0, 4);
  return `${formatDate(first, !sameYear)} – ${formatDate(last)}`;
};

const capitalize = (value: string) => `${value.charAt(0).toUpperCase()}${value.slice(1)}`;

const formatSelectedShift = (schedules: AppointmentListItem["schedules"]) => {
  const shifts = Array.from(new Set(schedules.map((s) => s.shift).filter(Boolean)));
  return shifts.length ? shifts.map(capitalize).join(", ") : "Not available";
};

export const mapAppointmentToBooking = (appointment: AppointmentListItem): Booking => {
  const schedules = appointment.schedules ?? [];
  return {
    id: String(appointment.id),
    clinicId: appointment.clinic,
    // Clinic name and location are not in the appointment API yet.
    clinicName: `Clinic #${appointment.clinic}`,
    tab: tabForStatus(appointment.status),
    bookingId: appointment.appointment_id,
    amount: Number(appointment.total_price) || 0,
    treatmentType: formatTreatmentType(appointment.treatment_type?.treatment_type ?? ""),
    treatmentDates: formatTreatmentDates(schedules),
    selectedShift: formatSelectedShift(schedules),
    location: "Not available",
  };
};

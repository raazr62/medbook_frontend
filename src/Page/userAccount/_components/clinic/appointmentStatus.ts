import type { AppointmentListItem, AppointmentStatus } from "../../../../lib/clinicApi";

export const STATUS_LOOK: Record<AppointmentStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

/** Same order as the backend (apps/appoinment/booking_rules.py). */
const NEXT: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const nextStatuses = (status: AppointmentStatus) => NEXT[status] ?? [];

export const needsIsolation = ({ health_status: health }: AppointmentListItem) =>
  Boolean(health?.hivpositive || health?.hvbpositive || health?.hcvpositive);

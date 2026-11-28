/** Bookings of patients and clinics. Who may do what, and until when, is decided by the backend. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { apiGet, apiPatchJson, apiPostForm, type ApiEnvelope } from "./apiClient";
import { DOCUMENT_REFRESH_MS, myClinicKey, type Shift, type TreatmentCode } from "./clinicPortalApi";
import type { OwnReview } from "./reviewApi";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type CancelKind = "patient" | "declined" | "clinic" | "staff" | "expired" | "no_report";

/** Why a patient cancels: the same list as the backend (apps/appoinment/models.py). "other" needs words. */
export const CANCEL_CODES = [
  "plans", "health", "dates", "slow_reply", "communication", "price", "location", "other_clinic", "mistake", "other",
] as const;
export type CancelCode = (typeof CANCEL_CODES)[number];

export const ACCESS_TYPES = ["fistula", "graft", "catheter"] as const;
export const MOBILITY_TYPES = ["walks", "help", "wheelchair", "stretcher"] as const;

export type Session = {
  treatment_date: string;
  shift: Shift;
  /** "08:00", when the clinic entered its times. */
  start_time?: string | null;
  end_time?: string | null;
};

/** What the patient enters. The form sends it; patient and clinic read it. */
export type BookingAnswers = {
  schedules: Session[];
  treatment_type: { treatment_type: TreatmentCode | "" } | null;
  patient_detail: {
    full_name: string;
    email: string;
    phone: string;
    birth_date: string;
    language: string;
    emergency_contact: string;
    stay_address: string;
  } | null;
  health_status: { hivpositive: boolean; hvbpositive: boolean; hcvpositive: boolean } | null;
  insurance: { ehic_holder: boolean; ghic_holder: boolean } | null;
  dialysis: {
    vascular_access: (typeof ACCESS_TYPES)[number] | "";
    dry_weight: string | null;
    sessions_per_week: number | null;
    mobility: (typeof MOBILITY_TYPES)[number] | "";
    allergies: string;
  } | null;
  care_partner: { bringing_partner: boolean } | null;
  home_clinic: {
    clinic_name: string;
    home_clinic_consultant_name: string;
    /** ISO 3166 code, or empty. */
    country: string;
  } | null;
};

export type Booking = BookingAnswers & {
  id: number;
  user: number | null;
  clinic: number | null;
  clinic_name: string | null;
  clinic_location: string;
  /** Once the clinic has accepted. */
  clinic_contact: { address: string; phone: string } | null;
  /** The short booking number. */
  formatted_booking_id: string;
  status: BookingStatus;
  total_price: string;
  created_at: string;
  /** An unanswered request ends then. */
  respond_by: string | null;
  /** The patient can cancel online until then. */
  cancel_by: string | null;
  cancel_kind: CancelKind | "";
  /** Chosen by the patient. */
  cancel_code: CancelCode | "";
  cancel_reason: string;
  /** What I may do with the booking now. */
  allowed_statuses: BookingStatus[];
  can_add_reports: boolean;
  medical_reports: { id: number; file_url: string }[];
  /** I may write or change my review of this clinic. */
  can_review: boolean;
  my_review: OwnReview | null;
};

export type BookingRequest = BookingAnswers & {
  clinic: number;
  terms_accepted: boolean;
  health_data_consent: boolean;
  medical_reports: File[];
};

export type BookingSummary = Record<BookingStatus | "total", number>;

type BookingList = { summary: BookingSummary; data: Booking[] };

export const bookingDetailsPath = (id: number) => `/booking/${id}`;

/** My bookings as a patient, or (with the same request) those of my clinic. */
export const useBookings = (enabled = true) => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["bookings", userId],
    queryFn: async () => (await apiGet<ApiEnvelope<BookingList>>("/appointments/", { accessToken })).data,
    enabled: enabled && Boolean(accessToken),
    refetchInterval: DOCUMENT_REFRESH_MS,
  });
};

export const useBooking = (id: number | null) => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["bookings", userId, id],
    queryFn: async () => (await apiGet<ApiEnvelope<Booking>>(`/appointments/${id}/`, { accessToken })).data,
    enabled: id !== null && Boolean(accessToken),
    refetchInterval: DOCUMENT_REFRESH_MS,
    retry: false,
  });
};

/** A change to a booking: everything that shows it is loaded again. */
const useBookingAction = <TInput>(send: (input: TInput, accessToken: string | null) => Promise<ApiEnvelope<Booking>>) => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: async (input: TInput) => (await send(input, accessToken)).data,
    // Also after a refusal: the other side may have answered meanwhile.
    onSettled: () =>
      Promise.all(
        [["bookings"], ["booked-slots"], myClinicKey(userId)].map((queryKey) => queryClient.invalidateQueries({ queryKey }))
      ),
  });
};

export const useRequestBooking = () =>
  useBookingAction(({ medical_reports, ...answers }: BookingRequest, accessToken) => {
    const form = new FormData();
    Object.entries(answers).forEach(([key, value]) =>
      form.append(key, typeof value === "object" ? JSON.stringify(value) : String(value))
    );
    medical_reports.forEach((file) => form.append("medical_reports", file));
    return apiPostForm("/appointments/", form, { accessToken });
  });

export type StatusChange = { id: number; status: BookingStatus; reason?: string; code?: CancelCode };

export const useChangeStatus = () =>
  useBookingAction(({ id, ...change }: StatusChange, accessToken) =>
    apiPatchJson(`/appointments/${id}/`, change, { accessToken })
  );

export const useAddReports = () =>
  useBookingAction(({ id, files }: { id: number; files: File[] }, accessToken) => {
    const form = new FormData();
    files.forEach((file) => form.append("medical_reports", file));
    return apiPostForm(`/appointments/${id}/reports/`, form, { accessToken });
  });

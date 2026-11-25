/** The signed-in owner's clinic: registration, portal and review. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  apiDelete,
  apiGet,
  apiPatchJson,
  apiPostForm,
  apiPostJson,
  type ApiEnvelope,
} from "./apiClient";
import { useAuthStore } from "../store/authStore";

export type ClinicStatus = "pending" | "changes_requested" | "approved" | "draft" | "rejected";
export type RequirementCode = "location" | "description" | "photo" | "service" | "licence";
export type DocumentKind = "licence" | "accreditation" | "other";
export type Infection = "HIV" | "HBV" | "HCV";
export type TreatmentCode = "HD" | "HDF";

export const INFECTIONS: Infection[] = ["HIV", "HBV", "HCV"];
export const TREATMENT_CODES: TreatmentCode[] = ["HD", "HDF"];
export const DOCUMENT_KINDS: DocumentKind[] = ["licence", "accreditation", "other"];
// Same limits as the backend (apps/utils/uploads.py).
export const MAX_PHOTOS = 12;
export const PHOTO_RULES = { types: ["image/jpeg", "image/png", "image/webp"], maxMb: 5 };
export const DOCUMENT_RULES = { types: ["application/pdf", "image/jpeg", "image/png"], maxMb: 10 };

export type ClinicService = {
  id: number;
  treatment_name: string;
  treatment_code: string | null;
  price: string;
  duration: string | null;
  description: string | null;
  is_active: boolean;
};

export type ClinicPhoto = { id: number; image_url: string; order: number };

export type ClinicDocument = {
  id: number;
  kind: DocumentKind;
  name: string;
  url: string;
  created_at: string;
};

export type ReviewEventKind = "submitted" | "edited" | "info_requested" | "approved" | "rejected";

export type ReviewEvent = {
  id: number;
  kind: ReviewEventKind;
  message: string;
  requested_items: RequirementCode[];
  created_at: string;
};

export type ClinicListing = {
  id: number;
  title: string | null;
  description: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  distance_from_city_center: string | null;
  per_treatment_price: string;
  images: ClinicPhoto[];
  treatments: ClinicService[];
  facilities: string[];
  insurances: string[];
  payment_methods: string[];
};

export type MyClinic = {
  id: number;
  status: ClinicStatus;
  is_live: boolean;
  can_submit: boolean;
  missing: RequirementCode[];
  open_request: ReviewEvent | null;
  rejection_reason: string | null;
  submitted_at: string | null;
  clinic_name: string;
  clinic_group: string | null;
  contact_person: string;
  email: string;
  phone_number: string;
  total_beds: number | null;
  accepted_infectious: Infection[];
  facility_license_number: string | null;
  accreditation_authority: string | null;
  documents: ClinicDocument[];
  profile: ClinicListing;
  history: ReviewEvent[];
  /** Booking requests waiting for an answer. */
  pending_bookings: number;
};

export type ClinicDetailsInput = Partial<
  Pick<
    MyClinic,
    | "clinic_name" | "clinic_group" | "contact_person" | "phone_number" | "total_beds"
    | "accepted_infectious" | "facility_license_number" | "accreditation_authority"
  > &
    Pick<
      ClinicListing,
      | "title" | "description" | "country" | "city" | "address" | "latitude" | "longitude"
      | "distance_from_city_center" | "facilities" | "insurances" | "payment_methods"
    >
>;

export type ServiceInput = Omit<ClinicService, "id">;

export type RegistrationInput = {
  clinic_name: string;
  clinic_group: string;
  contact_person: string;
  phone_number: string;
  total_beds: string;
  country: string;
  city: string;
  address: string;
  accepted_infectious: Infection[];
  treatments: TreatmentCode[];
  facility_license_number: string;
  accreditation_authority: string;
  licence_document: File;
  privacy_and_terms_accepted: boolean;
  compliance_confirmed: boolean;
};

type ClinicEnvelope = ApiEnvelope<{ clinic: MyClinic | null }>;

export const myClinicKey = (userId?: number) => ["my-clinic", userId] as const;
// Document links in the response stop working after 10 minutes.
export const DOCUMENT_REFRESH_MS = 8 * 60 * 1000;

export const useMyClinic = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  return useQuery({
    queryKey: myClinicKey(user?.id),
    queryFn: async () => (await apiGet<ClinicEnvelope>("/clinics/me/", { accessToken })).data.clinic,
    enabled: Boolean(accessToken) && user?.role === "CLINIC_OWNER",
    refetchInterval: DOCUMENT_REFRESH_MS,
  });
};

/** Every change returns the whole clinic, which replaces the cached one. */
export const useClinicAction = <TInput = void>(
  send: (input: TInput, accessToken: string | null) => Promise<ClinicEnvelope>
) => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: (input: TInput) => send(input, accessToken),
    onSuccess: (response) => queryClient.setQueryData(myClinicKey(userId), response.data.clinic),
  });
};

const toFormData = (values: Record<string, string | boolean | File | File[] | string[]>) => {
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    const items = Array.isArray(value) ? value : [value];
    items.forEach((item) => form.append(key, item instanceof File ? item : String(item)));
  });
  return form;
};

export const registerClinic = (input: RegistrationInput, accessToken: string | null) =>
  apiPostForm<ClinicEnvelope>("/clinics/register/", toFormData(input), { accessToken });

export const updateClinic = (input: ClinicDetailsInput, accessToken: string | null) =>
  apiPatchJson<ClinicEnvelope>("/clinics/me/", input, { accessToken });

export type Place = { label: string; latitude: string; longitude: string };

/** Places matching an address, for the map pin. */
export const searchPlaces = (q: string, accessToken: string | null) =>
  apiGet<ApiEnvelope<{ results: Place[] }>>("/clinics/me/location/search/", { accessToken, params: { q } });

export const submitClinic = (message: string, accessToken: string | null) =>
  apiPostJson<ClinicEnvelope>("/clinics/me/submit/", { message }, { accessToken });

export const addPhotos = (images: File[], accessToken: string | null) =>
  apiPostForm<ClinicEnvelope>("/clinics/me/images/", toFormData({ images }), { accessToken });

export const reorderPhotos = (order: number[], accessToken: string | null) =>
  apiPatchJson<ClinicEnvelope>("/clinics/me/images/", { order }, { accessToken });

export const deletePhoto = (id: number, accessToken: string | null) =>
  apiDelete<ClinicEnvelope>(`/clinics/me/images/${id}/`, { accessToken });

export const saveService = (
  { id, ...input }: Partial<ServiceInput> & { id?: number },
  accessToken: string | null
) =>
  id
    ? apiPatchJson<ClinicEnvelope>(`/clinics/me/treatments/${id}/`, input, { accessToken })
    : apiPostJson<ClinicEnvelope>("/clinics/me/treatments/", input, { accessToken });

export const deleteService = (id: number, accessToken: string | null) =>
  apiDelete<ClinicEnvelope>(`/clinics/me/treatments/${id}/`, { accessToken });

export const addDocument = (input: { kind: DocumentKind; file: File }, accessToken: string | null) =>
  apiPostForm<ClinicEnvelope>("/clinics/me/documents/", toFormData(input), { accessToken });

export const deleteDocument = (id: number, accessToken: string | null) =>
  apiDelete<ClinicEnvelope>(`/clinics/me/documents/${id}/`, { accessToken });

// Availability: saved at once, never needs a review.

export type Shift = "morning" | "afternoon" | "evening";
export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type AvailabilitySettings = {
  weekly_schedule: { day_of_week: Weekday; is_open: boolean }[];
  shift_timings: {
    shift: Shift;
    is_enabled: boolean;
    start_time: string | null;
    end_time: string | null;
    capacity: number;
  }[];
  blackout_dates: { id: number; date: string; reason: string }[];
  /** Booked before the clinic closed the day or the shift. */
  closed_bookings: { booking: number; number: string; date: string; shift: Shift }[];
};

const availabilityKey = (userId?: number) => ["my-clinic-availability", userId] as const;

export const useAvailability = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: availabilityKey(userId),
    queryFn: async () =>
      (await apiGet<ApiEnvelope<AvailabilitySettings>>("/availability-shifts/", { accessToken })).data,
    enabled: Boolean(accessToken),
  });
};

export const useAvailabilityAction = <TInput>(
  send: (input: TInput, accessToken: string | null) => Promise<unknown>
) => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: (input: TInput) => send(input, accessToken),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: availabilityKey(userId) }),
  });
};

export const saveAvailability = (
  input: Pick<AvailabilitySettings, "weekly_schedule" | "shift_timings">,
  accessToken: string | null
) => apiPostJson<unknown>("/availability-shifts/", input, { accessToken });

export const addBlackoutDate = (input: { date: string; reason: string }, accessToken: string | null) =>
  apiPostJson<unknown>("/blackout-dates/", input, { accessToken });

export const deleteBlackoutDate = (id: number, accessToken: string | null) =>
  apiDelete<unknown>(`/blackout-dates/${id}/`, { accessToken });

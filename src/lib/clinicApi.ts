import {
  apiGet,
  apiPostForm,
  apiPatchForm,
  apiDelete,
  ApiClientError,
  type ApiEnvelope,
} from "./apiClient";
import type { Infection, Shift } from "./clinicPortalApi";
import type { ClinicSearchInput } from "./clinicSearch";

export class ClinicApiError extends ApiClientError {
  constructor(message: string, status?: number) {
    super(message, status);
    this.name = "ClinicApiError";
  }
}

export type ClinicImage = {
  id: number;
  image: string;
  image_url: string;
};

export type ClinicTreatment = {
  id?: number;
  name?: string;
  title?: string;
  treatment_name?: string;
  treatment_code?: string | null;
  price?: string;
  amount?: string;
};

export type ClinicRating = {
  clinic: number;
  rating: string;
};

export type ClinicFacility = {
  id?: number;
  name?: string;
  facility_name?: string;
  title?: string;
};

export type ClinicInsurance = {
  id: number;
  insurance_name: string;
  clinic: number;
};

export type ClinicPaymentMethod = {
  id?: number;
  name?: string;
  payment_method?: string;
  payment_method_name?: string;
  title?: string;
};

export type ClinicAvailability = {
  id?: number;
  date?: string;
  day?: string;
};

type ClinicBase = {
  id: number;
  clinic: number;
  name: string;
  title: string;
  country: string;
  city: string;
  images: ClinicImage[];
  treatments: ClinicTreatment[];
  facilities: ClinicFacility[];
  insurances: ClinicInsurance[];
};

export type ClinicListItem = ClinicBase & {
  distance_from_city_center: string;
  ratings: ClinicRating[];
  average_rating: number;
  /** Only in a search with a date. */
  available_shifts?: { shift: Shift; is_full: boolean }[];
};

export type ClinicDetailsItem = ClinicBase & {
  description: string;
  address: string;
  latitude: string | null;
  longitude: string | null;
  per_treatment_price: string;
  accepted_infectious: Infection[] | null;
  payment_methods: ClinicPaymentMethod[];
  availabilities: ClinicAvailability[];
};

export type AppointmentPatientDetail = {
  full_name: string;
  email: string;
  phone: string;
  birth_date: string;
  language: string;
};

export type AppointmentSchedule = {
  treatment_date: string;
  shift: "morning" | "afternoon" | "evening";
};

export type AppointmentHealthStatus = {
  hivpositive: boolean;
  hvbpositive?: boolean;
  hbvpositive?: boolean;
  hcvpositive: boolean;
};

export type AppointmentInsurance = {
  ehic_holder: boolean;
  ghic_holder: boolean;
};

export type AppointmentTreatmentType = {
  treatment_type: "HD" | "HDF" | string;
};

export type AppointmentCarePartner = {
  bringing_partner: boolean;
};

export type AppointmentHomeClinic = {
  clinic_name: string;
  home_clinic_consultant_name: string;
  /** ISO 3166 code, or empty. */
  country: string;
};

export type AppointmentPayload = {
  clinic: string | number;
  patient_detail: AppointmentPatientDetail;
  schedules: AppointmentSchedule[];
  health_status: AppointmentHealthStatus;
  insurance: AppointmentInsurance;
  treatment_type: AppointmentTreatmentType;
  care_partner: AppointmentCarePartner;
  home_clinic: AppointmentHomeClinic;
  medical_reports?: File | null;
};

export type AppointmentResponseData = {
  id: number;
  user: number;
  clinic: number;
  appointment_id: string;
  schedules: {
    id: number;
    appointment: number;
    treatment_date: string;
    shift: string;
  }[];
  patient_detail: AppointmentPatientDetail & {
    id: number;
    appointment: number;
  };
  health_status: {
    id: number;
    appointment: number;
    hivpositive: boolean;
    hvbpositive: boolean;
    hcvpositive: boolean;
  };
  insurance: {
    id: number;
    appointment: number;
    ehic_holder: boolean;
    ghic_holder: boolean;
  };
  treatment_type: {
    id: number;
    appointment: number;
    treatment_type: string;
  };
  care_partner: {
    id: number;
    appointment: number;
    bringing_partner: boolean;
  };
  home_clinic: {
    id: number;
    appointment: number;
    clinic_name: string;
    home_clinic_consultant_name: string;
    country: string;
  };
  medical_reports?: {
    id: number;
    appointment: number;
    file_url: string;
  }[];
  status: string;
  created_at: string;
};

export type AppointmentListSchedule = {
  id: number;
  appointment: number;
  treatment_date: string;
  shift: "morning" | "afternoon" | "evening" | string;
};

export type BookedSlot = {
  treatment_date: string;
  shift: "morning" | "afternoon" | "evening" | string;
};

type BookedSlotsResponse = {
  clinic_id: string;
  count: number;
  booked_slots: BookedSlot[];
};

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type AppointmentListItem = {
  id: number;
  user: number;
  clinic: number | null;
  clinic_name: string | null;
  clinic_location: string;
  appointment_id: string;
  schedules: AppointmentListSchedule[];
  patient_detail: AppointmentPatientDetail & {
    id: number;
    appointment: number;
  } | null;
  health_status: {
    id: number;
    appointment: number;
    hivpositive: boolean;
    hvbpositive: boolean;
    hcvpositive: boolean;
  } | null;
  insurance: {
    id: number;
    appointment: number;
    ehic_holder: boolean;
    ghic_holder: boolean;
  } | null;
  treatment_type: {
    id: number;
    appointment: number;
    treatment_type: "HD" | "HDF" | string;
  } | null;
  care_partner: {
    id: number;
    appointment: number;
    bringing_partner: boolean;
  } | null;
  home_clinic: {
    id: number;
    appointment: number;
    clinic_name: string;
    home_clinic_consultant_name: string;
    country: string;
  } | null;
  medical_reports: {
    id: number;
    appointment: number;
    file_url: string;
  }[];
  status: AppointmentStatus;
  total_price?: string;
  created_at: string;
};

export type AppointmentSummary = {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
};

type AppointmentListResponse = {
  message: string;
  count: number;
  summary?: AppointmentSummary;
  total_appointments?: number;
  data: AppointmentListItem[];
};

export const getClinics = async () => {
  try {
    const res = await apiGet<ApiEnvelope<{ clinics: ClinicListItem[] }>>("/clinics/");
    return res.data;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

/** Live clinics by place, by free date, or both. With a date each clinic has its `available_shifts`. */
export const searchClinics = async ({ date, location }: ClinicSearchInput) => {
  try {
    const { clinics } = await apiGet<{ clinics: ClinicListItem[] }>("/clinic/search/", { params: { date, location } });
    return { clinics };
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export type NearbyKind = "visit" | "stay" | "eat";
export type NearbyPlace = { name: string; latitude: string; longitude: string; distance_m: number };

export const getNearbyPlaces = async (clinicId: number, kind: NearbyKind) =>
  (await apiGet<ApiEnvelope<{ places: NearbyPlace[] }>>(`/clinics/${clinicId}/nearby/`, { params: { kind } })).data.places;

export const getClinicDetails = async (clinicId: string | number) => {
  try {
    const res = await apiGet<ApiEnvelope<{ clinic: ClinicDetailsItem }>>(`/clinics/${clinicId}/`);
    return res.data;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

/**
 * GET /appointments/ answers { success, data: { summary, count, data: [...] } }.
 * Unwrap the envelope here so pages get { count, data: [...] } and never
 * see the nested shape.
 */
export const getAppointments = async (
  accessToken?: string | null
): Promise<AppointmentListResponse> => {
  try {
    const res = await apiGet<ApiEnvelope<AppointmentListResponse>>("/appointments/", {
      accessToken,
    });
    const payload = res.data;
    return { ...payload, data: Array.isArray(payload?.data) ? payload.data : [] };
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const getBookedSlots = async (clinicId: string | number) => {
  try {
    return await apiGet<BookedSlotsResponse>(
      `/appointments/booked-slots/?clinic_id=${encodeURIComponent(String(clinicId))}`
    );
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};



// Book appointment API
export const createAppointment = async (
  payload: AppointmentPayload,
  accessToken?: string | null
) => {
  const formData = new FormData();

  formData.append("clinic", String(payload.clinic));
  formData.append("patient_detail", JSON.stringify(payload.patient_detail));
  formData.append("schedules", JSON.stringify(payload.schedules));
  formData.append(
    "health_status",
    JSON.stringify({
      hivpositive: Boolean(payload.health_status.hivpositive),
      hvbpositive: Boolean(payload.health_status.hvbpositive ?? payload.health_status.hbvpositive),
      hcvpositive: Boolean(payload.health_status.hcvpositive),
    })
  );
  formData.append("insurance", JSON.stringify(payload.insurance));
  formData.append("treatment_type", JSON.stringify(payload.treatment_type));
  formData.append("care_partner", JSON.stringify(payload.care_partner));
  formData.append("home_clinic", JSON.stringify(payload.home_clinic));

  if (payload.medical_reports) {
    formData.append(
      "medical_reports",
      payload.medical_reports,
      payload.medical_reports.name
    );
  }

  try {
    return await apiPostForm<ApiEnvelope<AppointmentResponseData>>("/appointments/", formData, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const getAppointmentDetails = async (
  appointmentId: string | number,
  accessToken?: string | null
) => {
  try {
    return await apiGet<ApiEnvelope<AppointmentListItem>>(`/appointments/${appointmentId}/`, {
      accessToken,
    });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const updateAppointmentStatus = async (
  appointmentId: string | number,
  status: AppointmentStatus,
  accessToken?: string | null
) => {
  const formData = new FormData();
  formData.append("status", status);

  try {
    return await apiPatchForm<ApiEnvelope<AppointmentListItem>>(
      `/appointments/${appointmentId}/`,
      formData,
      { accessToken }
    );
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const submitClinicRating = async (
  clinicId: string | number,
  rating: number,
  accessToken?: string | null
) => {
  const formData = new FormData();
  formData.append("clinic", String(clinicId));
  formData.append("rating", String(rating));

  try {
    return await apiPostForm<ApiEnvelope<any>>("/clinics/rating/", formData, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const checkoutAppointment = async (
  payload: {
    appointment_id: string | number;
    success_url: string;
    cancel_url: string;
    price_id?: string;
  },
  accessToken?: string | null
) => {
  const formData = new FormData();
  formData.append("appointment_id", String(payload.appointment_id));
  formData.append("success_url", payload.success_url);
  formData.append("cancel_url", payload.cancel_url);
  if (payload.price_id) formData.append("price_id", payload.price_id);

  try {
    return await apiPostForm<ApiEnvelope<{ url?: string; session_id?: string }>>(
      "/checkout/appointment/",
      formData,
      { accessToken }
    );
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const getClinicStats = async () => {
  try {
    return await apiGet<ApiEnvelope<any>>("/clinic/stats/");
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

// ─── Subscriptions ────────────────────────────────────────────────────────────
export const getSubscriptionPackages = async (accessToken?: string | null) => {
  try {
    return await apiGet<ApiEnvelope<any>>("/subscription/packages/", { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const getCurrentSubscription = async (accessToken?: string | null) => {
  try {
    return await apiGet<ApiEnvelope<any>>("/current/subscription/", { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const cancelSubscription = async (priceId: string, accessToken?: string | null) => {
  const formData = new FormData();
  formData.append("price_id", priceId);

  try {
    return await apiPostForm<ApiEnvelope<any>>("/cancel/subscription/", formData, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const saveDeviceToken = async (
  token: string,
  deviceType: "android" | "ios" | "web",
  accessToken?: string | null
) => {
  const formData = new FormData();
  formData.append("token", token);
  formData.append("device_type", deviceType);

  try {
    return await apiPostForm<ApiEnvelope<any>>("/device-token/", formData, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const getNotifications = async (tab: "new" | "earlier" = "new", accessToken?: string | null) => {
  try {
    return await apiGet<ApiEnvelope<any>>(`/notification-list/?tab=${tab}`, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const markNotificationRead = async (id: number | string, accessToken?: string | null) => {
  const formData = new FormData();
  try {
    return await apiPostForm<ApiEnvelope<any>>(`/mark-read/${id}/`, formData, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const markAllNotificationsRead = async (tab: "earlier" | "new" = "earlier", accessToken?: string | null) => {
  const formData = new FormData();
  try {
    return await apiPostForm<ApiEnvelope<any>>(`/mark-all-read/?tab=${tab}`, formData, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const deleteNotification = async (id: number | string, accessToken?: string | null) => {
  try {
    return await apiDelete<ApiEnvelope<any>>(`/delete/${id}/`, { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};

export const deleteAllNotifications = async (accessToken?: string | null) => {
  try {
    return await apiDelete<ApiEnvelope<any>>("/delete-all/", { accessToken });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new ClinicApiError(error.message, error.status);
    }
    throw error;
  }
};



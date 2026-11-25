import {
  apiGet,
  apiPostForm,
  apiDelete,
  ApiClientError,
  type ApiEnvelope,
} from "./apiClient";
import type { Infection, Shift } from "./clinicPortalApi";
import type { ClinicSearch } from "./clinicSearch";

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
  /** `null` without reviews. */
  average_rating: number | null;
  review_count: number;
};

export type ClinicListItem = ClinicBase & {
  distance_from_city_center: string;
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

export type BookedSlot = {
  treatment_date: string;
  shift: Shift;
};

/** The numbers of the booking rules. */
export type BookingRules = {
  notice_hours: number;
  respond_hours: number;
  cancel_hours: number;
  max_sessions: number;
  max_reports: number;
};

type BookedSlotsResponse = {
  booked_slots: BookedSlot[];
  /** Only of shifts whose times the clinic entered. */
  shift_times: Partial<Record<Shift, { start: string; end: string }>>;
  rules: BookingRules;
};

export const CLINICS_PER_PAGE = 9; // as the API sends them

export type PageInfo = { page: number; pages: number; total: number; page_size: number };

export type ClinicPage = { clinics: ClinicListItem[]; pagination: PageInfo };

/** One page of live clinics. With a date, only those free that day, with their `available_shifts`. */
export const getClinics = async (search: ClinicSearch) => {
  try {
    return (await apiGet<ApiEnvelope<ClinicPage>>("/clinics/", { params: search })).data;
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



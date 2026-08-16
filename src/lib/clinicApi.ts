const API_BASE_URL = "https://alrahman87.softvencealpha.com/api";

type ApiEnvelope<T> = {
  status: number;
  success: boolean;
  message: string;
  data: T;
};

type ApiErrorBody = {
  message?: string;
  detail?: string;
  error?: string;
  errors?: Record<string, string[] | string>;
};

export class ClinicApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ClinicApiError";
    this.status = status;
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

export type ClinicAcceptedPatient = {
  id?: number;
  name?: string;
  patient_type?: string;
  title?: string;
};

export type ClinicPaymentMethod = {
  id?: number;
  name?: string;
  payment_method?: string;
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
};

export type ClinicDetailsItem = ClinicBase & {
  description: string;
  address: string;
  latitude: string;
  longitude: string;
  per_treatment_price: string;
  accepted_patients: ClinicAcceptedPatient[];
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

export type AppointmentPayload = {
  clinic: string | number;
  patient_detail: AppointmentPatientDetail;
  schedules: AppointmentSchedule[];
  health_status: {
    hivpositive: boolean;
    hbvpositive: boolean;
    hcvpositive: boolean;
  };
  insurance: {
    ehic_holder: boolean;
    ghic_holder: boolean;
  };
  treatment_type: {
    treatment_type: "HD" | "HDF";
  };
  care_partner: {
    bringing_partner: boolean;
  };
  home_clinic: {
    clinic_name: string;
    home_clinic_consultant_name: string;
  };
  medical_reports?: File | null;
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

export type AppointmentListItem = {
  id: number;
  user: number;
  clinic: number;
  appointment_id: string;
  schedules: AppointmentListSchedule[];
  patient_detail: AppointmentPatientDetail & {
    id: number;
    appointment: number;
  };
  health_status: {
    id: number;
    appointment: number;
    hivpositive: boolean;
    hbvpositive?: boolean;
    hvbpositive?: boolean;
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
    treatment_type: "HD" | "HDF" | string;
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
  };
  medical_reports: {
    id: number;
    appointment: number;
    file_url: string;
  }[];
  status: string;
  created_at: string;
};

type AppointmentListResponse = {
  message: string;
  count: number;
  data: AppointmentListItem[];
};

const parseJson = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

const extractErrorMessage = (body: ApiErrorBody | null) => {
  if (body?.message) return body.message;
  if (body?.detail) return body.detail;
  if (body?.error) return body.error;

  if (body?.errors) {
    const firstError = Object.values(body.errors)[0];
    if (Array.isArray(firstError)) return firstError[0];
    if (typeof firstError === "string") return firstError;
  }

  return "Something went wrong. Please try again.";
};

const get = async <T>(path: string) => {
  const response = await fetch(`${API_BASE_URL}${path}`);
  const body = await parseJson<ApiEnvelope<T> & ApiErrorBody>(response);

  if (!response.ok || !body?.success) {
    throw new ClinicApiError(extractErrorMessage(body), response.status);
  }

  return body.data;
};

const getWithAuth = async <T>(path: string, accessToken?: string | null) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: accessToken
      ? {
          Authorization: `Bearer ${accessToken}`,
        }
      : undefined,
  });
  const body = await parseJson<T & ApiErrorBody>(response);

  if (!response.ok || !body) {
    throw new ClinicApiError(extractErrorMessage(body), response.status);
  }

  return body as T;
};

export const getClinics = () =>
  get<{ clinics: ClinicListItem[] }>("/clinics/");

export type ClinicSearchParams = {
  date: string;
  location: string;
};

type ClinicSearchResponse = {
  location: string;
  date: string;
  count: number;
  clinics: ClinicListItem[];
};

export const searchClinics = async ({ date, location }: ClinicSearchParams) => {
  const params = new URLSearchParams({
    date,
    location,
  });
  const response = await fetch(`${API_BASE_URL}/clinic/search/?${params.toString()}`);
  const body = await parseJson<ClinicSearchResponse & ApiErrorBody>(response);

  if (!response.ok || !body) {
    throw new ClinicApiError(extractErrorMessage(body), response.status);
  }

  return { clinics: body.clinics ?? [] };
};

export const getClinicDetails = (clinicId: string | number) =>
  get<{ clinic: ClinicDetailsItem }>(`/clinics/${clinicId}/`);

export const getAppointments = (accessToken?: string | null) =>
  getWithAuth<AppointmentListResponse>("/appointments/", accessToken);

export const getBookedSlots = (clinicId: string | number) =>
  getWithAuth<BookedSlotsResponse>(
    `/appointments/booked-slots/?clinic_id=${encodeURIComponent(String(clinicId))}`
  );

export const createAppointment = async (
  payload: AppointmentPayload,
  accessToken?: string | null
) => {
  const formData = new FormData();

  formData.append("clinic", String(payload.clinic));
  formData.append("patient_detail", JSON.stringify(payload.patient_detail));
  formData.append("schedules", JSON.stringify(payload.schedules));
  formData.append("health_status", JSON.stringify(payload.health_status));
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

  const response = await fetch(`${API_BASE_URL}/appointments/`, {
    method: "POST",
    headers: accessToken
      ? {
          Authorization: `Bearer ${accessToken}`,
        }
      : undefined,
    body: formData,
  });

  const body = await parseJson<ApiEnvelope<unknown> & ApiErrorBody>(response);

  if (!response.ok || body?.success === false) {
    throw new ClinicApiError(extractErrorMessage(body), response.status);
  }

  return body;
};

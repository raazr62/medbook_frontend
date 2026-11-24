import type { AppointmentPayload } from "../../../lib/clinicApi";
import type { Shift, TreatmentCode } from "../../../lib/clinicPortalApi";
import { dateKey } from "../../../lib/clinicSlots";

export type ChosenDate = { date: string; shift: Shift };

export type BookingValues = {
  dates: ChosenDate[];
  treatment: TreatmentCode | "";
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  language: string;
  infections: ("hiv" | "hbv" | "hcv")[];
  insurance: ("ehic" | "ghic")[];
  carePartner: boolean;
  homeClinic: string;
  consultant: string;
  report: File | null;
};

export type BookingErrors = Partial<Record<keyof BookingValues, "required" | "email" | "phone" | "birthDate" | "dates" | "shift">>;

export const LANGUAGES = ["English", "Arabic", "French", "Spanish"];

type Person = { full_name?: string; email?: string };

/** Nothing is chosen for the patient: only what their account already says. */
export const emptyBooking = (person: Person | null, onlyTreatment: TreatmentCode | ""): BookingValues => ({
  dates: [],
  treatment: onlyTreatment,
  fullName: person?.full_name ?? "",
  email: person?.email ?? "",
  phone: "",
  birthDate: "",
  language: "English",
  infections: [],
  insurance: [],
  carePartner: false,
  homeClinic: "",
  consultant: "",
  report: null,
});

export const checkBooking = (values: BookingValues, isOpen: (chosen: ChosenDate) => boolean): BookingErrors => {
  const errors: BookingErrors = {};
  if (!values.dates.length) errors.dates = "dates";
  else if (!values.dates.every(isOpen)) errors.dates = "shift";
  if (!values.treatment) errors.treatment = "required";
  (["fullName", "email", "phone", "birthDate"] as const).forEach((field) => {
    if (!values[field].trim()) errors[field] = "required";
  });
  if (!errors.email && !/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "email";
  if (!errors.phone && !/^\+?[0-9 ()-]{6,20}$/.test(values.phone.trim())) errors.phone = "phone";
  if (!errors.birthDate && !(values.birthDate >= "1900-01-01" && values.birthDate < dateKey(new Date())))
    errors.birthDate = "birthDate";
  return errors;
};

/** Exactly what the patient entered; empty fields stay empty. */
export const toPayload = (clinicId: number, values: BookingValues): AppointmentPayload => ({
  clinic: clinicId,
  patient_detail: {
    full_name: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    birth_date: values.birthDate,
    language: values.language,
  },
  schedules: values.dates.map(({ date, shift }) => ({ treatment_date: date, shift })),
  health_status: {
    hivpositive: values.infections.includes("hiv"),
    hvbpositive: values.infections.includes("hbv"),
    hcvpositive: values.infections.includes("hcv"),
  },
  insurance: { ehic_holder: values.insurance.includes("ehic"), ghic_holder: values.insurance.includes("ghic") },
  treatment_type: { treatment_type: values.treatment },
  care_partner: { bringing_partner: values.carePartner },
  home_clinic: { clinic_name: values.homeClinic.trim(), home_clinic_consultant_name: values.consultant.trim() },
  medical_reports: values.report,
});

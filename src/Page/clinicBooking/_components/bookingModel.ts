import type { AppointmentPayload } from "../../../lib/clinicApi";
import type { Infection, Shift, TreatmentCode } from "../../../lib/clinicPortalApi";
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
  /** ISO 3166 code, or empty. */
  homeCountry: string;
  consultant: string;
  report: File | null;
};

export type BookingErrors = Partial<
  Record<keyof BookingValues, "required" | "email" | "phone" | "birthDate" | "dates" | "shift" | "infections">
>;

const INFECTION_CODES = { hiv: "HIV", hbv: "HBV", hcv: "HCV" } as const satisfies Record<string, Infection>;

/** The patient's infections this clinic does not treat. The backend refuses them too. */
export const refusedInfections = (
  infections: BookingValues["infections"],
  clinic: { accepted_infectious?: Infection[] | null }
) => infections.map((code) => INFECTION_CODES[code]).filter((code) => !clinic.accepted_infectious?.includes(code));

/**
 * Answers sent while the session was ending, kept in memory only (never on disk:
 * they are medical) so signing in again does not lose them.
 */
let unsent: { clinicId: number; userId: number; values: BookingValues } | null = null;

export const keepUnsent = (clinicId: number, userId: number | undefined, values: BookingValues) => {
  unsent = userId === undefined ? null : { clinicId, userId, values };
};
export const dropUnsent = () => {
  unsent = null;
};
export const findUnsent = (clinicId: number, userId: number | undefined) =>
  unsent && unsent.clinicId === clinicId && unsent.userId === userId ? unsent.values : null;

export const LANGUAGES = ["English", "Arabic", "French", "Spanish"];

type Person = { full_name?: string; email?: string };

/** Nothing is chosen for the patient: only the date they searched for and what their account says. */
export const emptyBooking = (
  person: Person | null,
  onlyTreatment: TreatmentCode | "",
  searched: ChosenDate | null
): BookingValues => ({
  dates: searched ? [searched] : [],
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
  homeCountry: "",
  consultant: "",
  report: null,
});

export const checkBooking = (
  values: BookingValues,
  isOpen: (chosen: ChosenDate) => boolean,
  refused: Infection[]
): BookingErrors => {
  const errors: BookingErrors = {};
  if (refused.length) errors.infections = "infections";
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
  home_clinic: {
    clinic_name: values.homeClinic.trim(),
    home_clinic_consultant_name: values.consultant.trim(),
    country: values.homeCountry,
  },
  medical_reports: values.report,
});

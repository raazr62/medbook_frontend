import { ACCESS_TYPES, MOBILITY_TYPES, type BookingRequest } from "../../../lib/bookingApi";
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
  emergencyContact: string;
  stayAddress: string;
  /** Empty until answered; "none" stands alone. */
  infections: ("none" | "hiv" | "hbv" | "hcv")[];
  insurance: ("ehic" | "ghic")[];
  carePartner: boolean;
  access: (typeof ACCESS_TYPES)[number] | "";
  mobility: (typeof MOBILITY_TYPES)[number] | "";
  dryWeight: string;
  sessionsPerWeek: string;
  allergies: string;
  homeClinic: string;
  /** ISO 3166 code, or empty. */
  homeCountry: string;
  consultant: string;
  reports: File[];
  terms: boolean;
  healthConsent: boolean;
};

export const STEPS = ["dates", "patient", "review"] as const;
export type Step = 1 | 2 | 3;

export type BookingErrors = Partial<
  Record<
    keyof BookingValues,
    "required" | "email" | "phone" | "birthDate" | "dates" | "shift" | "tooMany" | "answer" | "infections" | "weight" | "reports" | "consent"
  >
>;

/** Where each answer is asked; the patient step has everything else. */
const STEP_OF: Partial<Record<keyof BookingValues, Step>> = { dates: 1, treatment: 1, terms: 3, healthConsent: 3 };

/** The first step with an error, if any. */
export const stepOf = (errors: BookingErrors) =>
  (Object.keys(errors) as (keyof BookingValues)[]).map((field) => STEP_OF[field] ?? 2).sort()[0] as Step | undefined;

export const errorsOn = (step: Step, errors: BookingErrors): BookingErrors =>
  Object.fromEntries(
    (Object.entries(errors) as [keyof BookingValues, string][]).filter(([field]) => (STEP_OF[field] ?? 2) === step)
  );

const INFECTION_CODES = { hiv: "HIV", hbv: "HBV", hcv: "HCV" } as const satisfies Record<string, Infection>;

/** "None of these" and an infection rule each other out: the last tap counts. */
export const chooseInfections = (before: BookingValues["infections"], after: BookingValues["infections"]): BookingValues["infections"] =>
  after.includes("none") && after.length > 1 ? (before.includes("none") ? after.filter((code) => code !== "none") : ["none"]) : after;

/** The patient's infections this clinic does not treat. The backend refuses them too. */
export const refusedInfections = (
  infections: BookingValues["infections"],
  clinic: { accepted_infectious?: Infection[] | null }
) =>
  infections
    .flatMap((code) => (code === "none" ? [] : [INFECTION_CODES[code]]))
    .filter((code) => !clinic.accepted_infectious?.includes(code));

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

type Person = { full_name?: string; email?: string; phone?: string; dob?: string };

/** Nothing is chosen for the patient: only the date they searched for and what their profile says. */
export const emptyBooking = (
  person: Person | null,
  onlyTreatment: TreatmentCode | "",
  searched: ChosenDate | null
): BookingValues => ({
  dates: searched ? [searched] : [],
  treatment: onlyTreatment,
  fullName: person?.full_name ?? "",
  email: person?.email ?? "",
  phone: person?.phone ?? "",
  birthDate: person?.dob ?? "",
  language: "English",
  emergencyContact: "",
  stayAddress: "",
  infections: [],
  insurance: [],
  carePartner: false,
  access: "",
  mobility: "",
  dryWeight: "",
  sessionsPerWeek: "",
  allergies: "",
  homeClinic: "",
  homeCountry: "",
  consultant: "",
  reports: [],
  terms: false,
  healthConsent: false,
});

type Limits = { isOpen: (chosen: ChosenDate) => boolean; refused: Infection[]; maxSessions: number; maxReports: number };

export const checkBooking = (values: BookingValues, { isOpen, refused, maxSessions, maxReports }: Limits): BookingErrors => {
  const errors: BookingErrors = {};
  if (!values.dates.length) errors.dates = "dates";
  else if (values.dates.length > maxSessions) errors.dates = "tooMany";
  else if (!values.dates.every(isOpen)) errors.dates = "shift";
  if (!values.treatment) errors.treatment = "required";
  (["fullName", "email", "phone", "birthDate"] as const).forEach((field) => {
    if (!values[field].trim()) errors[field] = "required";
  });
  if (!errors.email && !/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "email";
  if (!errors.phone && !/^\+?[0-9 ()-]{6,20}$/.test(values.phone.trim())) errors.phone = "phone";
  if (!errors.birthDate && !(values.birthDate >= "1900-01-01" && values.birthDate < dateKey(new Date())))
    errors.birthDate = "birthDate";
  if (!values.infections.length) errors.infections = "answer";
  else if (refused.length) errors.infections = "infections";
  const weight = values.dryWeight.trim();
  if (weight && !(/^\d{2,3}([.,]\d)?$/.test(weight) && Number(weight.replace(",", ".")) >= 10 && Number(weight.replace(",", ".")) <= 300))
    errors.dryWeight = "weight";
  if (values.reports.length > maxReports) errors.reports = "reports";
  if (!values.terms) errors.terms = "consent";
  if (!values.healthConsent) errors.healthConsent = "consent";
  return errors;
};

/** Exactly what the patient entered; empty fields stay empty. */
export const toRequest = (clinicId: number, values: BookingValues): BookingRequest => ({
  clinic: clinicId,
  patient_detail: {
    full_name: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    birth_date: values.birthDate,
    language: values.language,
    emergency_contact: values.emergencyContact.trim(),
    stay_address: values.stayAddress.trim(),
  },
  schedules: values.dates.map(({ date, shift }) => ({ treatment_date: date, shift })),
  health_status: {
    hivpositive: values.infections.includes("hiv"),
    hvbpositive: values.infections.includes("hbv"),
    hcvpositive: values.infections.includes("hcv"),
  },
  insurance: { ehic_holder: values.insurance.includes("ehic"), ghic_holder: values.insurance.includes("ghic") },
  treatment_type: { treatment_type: values.treatment },
  dialysis: {
    vascular_access: values.access,
    dry_weight: values.dryWeight.trim().replace(",", ".") || null,
    sessions_per_week: Number(values.sessionsPerWeek) || null,
    mobility: values.mobility,
    allergies: values.allergies.trim(),
  },
  care_partner: { bringing_partner: values.carePartner },
  home_clinic: {
    clinic_name: values.homeClinic.trim(),
    home_clinic_consultant_name: values.consultant.trim(),
    country: values.homeCountry,
  },
  medical_reports: values.reports,
  terms_accepted: values.terms,
  health_data_consent: values.healthConsent,
});

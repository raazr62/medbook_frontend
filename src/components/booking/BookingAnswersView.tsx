import { Pencil } from "lucide-react";
import type { ReactNode } from "react";
import type { BookingAnswers } from "../../lib/bookingApi";
import { countryLabel } from "../../lib/countries";
import { useBookingText } from "./useBookingText";

const Detail = ({ label, value, wide }: { label: string; value?: string | null; wide?: boolean }) =>
  value ? (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-sm font-medium break-words text-gray-900">{value}</dd>
    </div>
  ) : null;

type Props = {
  answers: BookingAnswers;
  /** Extra sections, e.g. the reports. */
  children?: ReactNode;
  /** Shows a button next to each part that leads back to it. */
  onEdit?: (part: "treatment" | "patient") => void;
  /** Heading level of the sections. */
  heading?: "h2" | "h3";
};

export const BookingSection = ({ title, onEdit, heading: Heading = "h3", children }: {
  title: string;
  onEdit?: { label: string; onClick: () => void };
  heading?: "h2" | "h3";
  children: ReactNode;
}) => (
  <section>
    <div className="mb-2 flex items-center justify-between gap-3">
      <Heading className="text-sm font-bold text-gray-900">{title}</Heading>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit.onClick}
          aria-label={`${onEdit.label}: ${title}`}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
        >
          <Pencil size={12} /> {onEdit.label}
        </button>
      )}
    </div>
    {children}
  </section>
);

/** Everything the patient entered. Empty answers are left out. */
export default function BookingAnswersView({ answers, children, onEdit, heading }: Props) {
  const { t, locale, formatDate, treatment, sessionLines } = useBookingText();
  const { patient_detail: patient, health_status: health, insurance, dialysis, care_partner: partner, home_clinic: home } = answers;
  const yesNo = (value: boolean) => (value ? t("common.yes") : t("common.no"));
  const list = (items: (string | false | null | undefined)[]) => items.filter(Boolean).join(", ");
  const edit = (part: "treatment" | "patient") =>
    onEdit && { label: t("booking.edit"), onClick: () => onEdit(part) };
  const grid = "grid grid-cols-1 gap-3 rounded-2xl bg-gray-50 p-4 sm:grid-cols-2";
  const infections = health && list([health.hivpositive && "HIV", health.hvbpositive && "HBV", health.hcvpositive && "HCV"]);

  return (
    <div className="space-y-5">
      <BookingSection title={t("clinic.bookings.treatment")} onEdit={edit("treatment")} heading={heading}>
        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-medium text-gray-900">{treatment(answers.treatment_type?.treatment_type ?? "")}</p>
          <ul className="mt-2 space-y-1.5">
            {sessionLines(answers.schedules).map(({ key, date, shift }) => (
              <li key={key} className="flex flex-wrap justify-between gap-x-4 border-t border-gray-200 pt-1.5 text-sm text-gray-700">
                <span>{date}</span>
                <span className="text-gray-500">{shift}</span>
              </li>
            ))}
          </ul>
        </div>
      </BookingSection>

      <BookingSection title={t("clinic.bookings.patient")} onEdit={edit("patient")} heading={heading}>
        <dl className={grid}>
          <Detail label={t("common.fullName")} value={patient?.full_name} />
          <Detail label={t("account.profile.dob")} value={patient?.birth_date && formatDate(patient.birth_date)} />
          <Detail label={t("common.emailAddress")} value={patient?.email} />
          <Detail label={t("clinic.form.phone")} value={patient?.phone} />
          <Detail label={t("language.button")} value={patient?.language} />
          <Detail label={t("booking.emergencyContact")} value={patient?.emergency_contact} />
          <Detail label={t("booking.stayAddress")} value={patient?.stay_address} wide />
        </dl>
      </BookingSection>

      <BookingSection title={t("clinic.bookings.health")} onEdit={edit("patient")} heading={heading}>
        <dl className={grid}>
          <Detail label={t("booking.infections")} value={health && (infections || t("booking.status.none"))} />
          <Detail label={t("clinic.bookings.insurance")} value={list([insurance?.ehic_holder && "EHIC", insurance?.ghic_holder && "GHIC"])} />
          <Detail label={t("booking.access")} value={dialysis?.vascular_access && t(`booking.accessTypes.${dialysis.vascular_access}`)} />
          <Detail label={t("booking.mobility")} value={dialysis?.mobility && t(`booking.mobilityTypes.${dialysis.mobility}`)} />
          <Detail label={t("booking.dryWeight")} value={dialysis?.dry_weight} />
          <Detail label={t("booking.sessionsPerWeek")} value={dialysis?.sessions_per_week ? String(dialysis.sessions_per_week) : ""} />
          <Detail label={t("booking.allergies")} value={dialysis?.allergies} wide />
          <Detail label={t("clinic.bookings.carePartner")} value={partner && yesNo(partner.bringing_partner)} />
          <Detail
            label={t("clinic.bookings.homeClinic")}
            value={home && list([home.clinic_name, home.home_clinic_consultant_name, home.country && countryLabel(home.country, home.country, locale)])}
          />
        </dl>
      </BookingSection>
      {children}
    </div>
  );
}

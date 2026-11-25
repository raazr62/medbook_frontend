import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, FileText, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countryLabel } from "../../../../lib/countries";
import type { AppointmentListItem } from "../../../../lib/clinicApi";
import { useBookingText } from "../bookings/useBookingText";
import { STATUS_LOOK, needsIsolation } from "./appointmentStatus";

const Detail = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="text-sm font-medium break-words text-gray-900">{value || "-"}</dd>
  </div>
);

export default function AppointmentDetailsModal({ appointment, onClose }: { appointment: AppointmentListItem; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const { formatDate, shiftNames, treatment, money } = useBookingText();
  const closeRef = useRef<HTMLButtonElement>(null);
  const { patient_detail: patient, health_status: health, insurance, care_partner: partner, home_clinic: home } = appointment;
  const yesNo = (value?: boolean) => (value ? t("common.yes") : t("common.no"));
  const homeCountry = home?.country && countryLabel(home.country, home.country, i18n.resolvedLanguage || "en");
  const reports = appointment.medical_reports ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const section = (title: string, content: React.ReactNode) => (
    <section>
      <h3 className="mb-2 text-sm font-bold text-gray-900">{title}</h3>
      {content}
    </section>
  );
  const grid = "grid grid-cols-1 gap-3 rounded-2xl bg-gray-50 p-4 sm:grid-cols-2";

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="booking-title" className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="min-w-0">
            <h2 id="booking-title" className="text-lg font-bold break-words text-gray-900">{patient?.full_name ?? t("clinic.bookings.unknownPatient")}</h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span className="break-all">{t("account.bookings.bookingId", { id: appointment.appointment_id })}</span>
              <span className={`rounded-full px-2 py-0.5 font-semibold ${STATUS_LOOK[appointment.status]}`}>{t(`clinic.bookings.filters.${appointment.status}`)}</span>
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t("common.close")} className="cursor-pointer rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={20} /></button>
        </header>

        <div className="space-y-5 overflow-y-auto p-5">
          {needsIsolation(appointment) && (
            <p className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-semibold text-amber-900">
              <AlertTriangle size={17} className="shrink-0" /> {t("clinic.bookings.isolationText")}
            </p>
          )}
          {section(t("clinic.bookings.patient"), (
            <dl className={grid}>
              <Detail label={t("common.emailAddress")} value={patient?.email} />
              <Detail label={t("clinic.form.phone")} value={patient?.phone} />
              <Detail label={t("account.profile.dob")} value={patient?.birth_date ? formatDate(patient.birth_date) : null} />
              <Detail label={t("language.button")} value={patient?.language} />
            </dl>
          ))}
          {section(t("clinic.bookings.treatment"), (
            <>
              <dl className={grid}>
                <Detail label={t("account.bookings.treatmentType")} value={treatment(appointment.treatment_type?.treatment_type ?? "")} />
                <Detail label={t("clinic.bookings.total")} value={money(Number(appointment.total_price) || 0)} />
              </dl>
              <ul className="mt-2 flex flex-wrap gap-2">
                {(appointment.schedules ?? []).map((slot) => (
                  <li key={slot.id} className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-700">
                    {formatDate(slot.treatment_date)} · {shiftNames([slot.shift])}
                  </li>
                ))}
              </ul>
            </>
          ))}
          {section(t("clinic.bookings.health"), (
            <dl className={grid}>
              <Detail label={t("clinic.infections.HIV")} value={yesNo(health?.hivpositive)} />
              <Detail label={t("clinic.infections.HBV")} value={yesNo(health?.hvbpositive)} />
              <Detail label={t("clinic.infections.HCV")} value={yesNo(health?.hcvpositive)} />
              <Detail label={t("clinic.bookings.insurance")} value={[insurance?.ehic_holder && "EHIC", insurance?.ghic_holder && "GHIC"].filter(Boolean).join(", ")} />
              <Detail label={t("clinic.bookings.carePartner")} value={yesNo(partner?.bringing_partner)} />
              <Detail label={t("clinic.bookings.homeClinic")} value={[home?.clinic_name, home?.home_clinic_consultant_name, homeCountry].filter(Boolean).join(", ")} />
            </dl>
          ))}
          {section(t("clinic.bookings.reports"), reports.length ? (
            <ul className="space-y-2">
              {reports.map((report, index) => (
                <li key={report.id}>
                  <a href={report.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-2xl border border-gray-200 p-3 text-sm font-semibold text-sky-700 hover:bg-sky-50">
                    <FileText size={17} /> {t("clinic.bookings.report", { number: index + 1 })}
                  </a>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-gray-500">{t("clinic.bookings.noReports")}</p>)}
        </div>
      </div>
    </div>,
    document.body
  );
}

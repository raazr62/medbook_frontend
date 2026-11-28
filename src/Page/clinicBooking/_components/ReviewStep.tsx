import { FileWarning } from "lucide-react";
import { useTranslation } from "react-i18next";
import BookingAnswersView, { BookingSection } from "../../../components/booking/BookingAnswersView";
import LegalConsentCheckbox from "../../../components/legal/LegalConsentCheckbox";
import type { BookingRules } from "../../../lib/clinicApi";
import { toRequest, type Step } from "./bookingModel";
import type { StepProps } from "./formParts";

type Props = StepProps & {
  clinic: { id: number; name: string };
  rules?: BookingRules;
  /** Shift times, for the list of sessions. */
  times: Partial<Record<string, { start: string; end: string }>>;
  onStep: (step: Step) => void;
};

/** Step 3: everything once more, what happens next, and the consents. */
export default function ReviewStep({ values, set, message, clinic, rules, times, onStep }: Props) {
  const { t } = useTranslation();
  const answers = toRequest(clinic.id, values);
  const schedules = answers.schedules.map((session) => ({
    ...session,
    start_time: times[session.shift]?.start,
    end_time: times[session.shift]?.end,
  }));

  return (
    <div className="space-y-6">
      <BookingAnswersView answers={{ ...answers, schedules }} heading="h2" onEdit={(part) => onStep(part === "treatment" ? 1 : 2)}>
        <BookingSection title={t("clinic.bookings.reports")} heading="h2" onEdit={{ label: t("booking.edit"), onClick: () => onStep(2) }}>
          {values.reports.length ? (
            <ul className="list-disc rounded-2xl bg-gray-50 p-4 ps-8 text-sm text-gray-900">
              {values.reports.map((file, index) => <li key={`${file.name}-${index}`} className="break-all">{file.name}</li>)}
            </ul>
          ) : (
            <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <FileWarning size={17} className="mt-0.5 shrink-0" /> {t("booking.noReportYet", { hours: rules?.respond_hours ?? "" })}
            </p>
          )}
        </BookingSection>
      </BookingAnswersView>

      <section className="rounded-2xl border border-sky-100 bg-sky-50 p-5">
        <h2 className="text-sm font-bold text-sky-900">{t("booking.nextTitle")}</h2>
        <ol className="mt-2 list-decimal space-y-1 ps-5 text-sm text-sky-900">
          <li>{t("booking.nextAnswer", { clinic: clinic.name, hours: rules?.respond_hours ?? "" })}</li>
          <li>{t("booking.nextPay")}</li>
          <li>{t("booking.nextCancel", { hours: rules?.cancel_hours ?? "" })}</li>
        </ol>
      </section>

      <section className="space-y-3">
        <LegalConsentCheckbox
          audience="patient"
          checked={values.terms}
          onChange={(checked) => set("terms", checked)}
          error={message("terms")}
        />
        <div>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={values.healthConsent}
              onChange={(e) => set("healthConsent", e.target.checked)}
              aria-invalid={Boolean(message("healthConsent"))}
              className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 accent-blue-600"
            />
            <span className="text-sm text-gray-600">{t("booking.healthConsent", { clinic: clinic.name })}</span>
          </label>
          {message("healthConsent") && <p className="mt-1 text-xs text-red-500">{message("healthConsent")}</p>}
        </div>
      </section>
    </div>
  );
}

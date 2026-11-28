import { useMemo } from "react";
import { AlertCircle, FileText, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ChoicePills from "../../../components/form/ChoicePills";
import FilePicker from "../../../components/form/FilePicker";
import { ACCESS_TYPES, MOBILITY_TYPES } from "../../../lib/bookingApi";
import { DOCUMENT_RULES, type Infection } from "../../../lib/clinicPortalApi";
import { dateKey } from "../../../lib/clinicSlots";
import { allCountries } from "../../../lib/countries";
import { chooseInfections, LANGUAGES } from "./bookingModel";
import { Problem, Section, SelectInput, TextInput, type StepProps } from "./formParts";

type Props = StepProps & { /** What this clinic does not treat. */ refused: Infection[]; maxReports: number };

/** Step 2: the patient, their health and their medical reports. */
export default function PatientStep({ refused, maxReports, ...step }: Props) {
  const { values, set, message } = step;
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const countries = useMemo(() => allCountries(locale), [locale]);
  const noAnswer = t("booking.noAnswer");

  return (
    <>
      <Section title={t("booking.patient")} text={t("booking.patientText")}>
        <TextInput {...step} name="fullName" label={t("common.fullName")} autoComplete="name" maxLength={200} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput {...step} name="email" label={t("common.emailAddress")} type="email" autoComplete="email" maxLength={200} dir="ltr" />
          <TextInput {...step} name="phone" label={t("booking.phone")} type="tel" autoComplete="tel" maxLength={20} dir="ltr" placeholder="+" />
          <TextInput {...step} name="birthDate" label={t("booking.birthDate")} type="date" autoComplete="bday" min="1900-01-01" max={dateKey(new Date())} />
          <SelectInput {...step} name="language" label={t("booking.language")}
            options={LANGUAGES.map((value) => ({ value, label: t(`booking.languages.${value}` as never) }))} />
          <TextInput {...step} name="stayAddress" label={t("booking.stayAddressLabel")} maxLength={255} autoComplete="off" />
          <TextInput {...step} name="emergencyContact" label={t("booking.emergencyLabel")} maxLength={200} autoComplete="off" />
        </div>
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={values.carePartner}
            onChange={(e) => set("carePartner", e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 accent-sky-500"
          />
          {t("booking.carePartner")}
        </label>
      </Section>

      <Section title={t("booking.health")} text={t("booking.healthText")}>
        <ChoicePills
          label={t("booking.infectionsLabel")}
          options={(["none", "hiv", "hbv", "hcv"] as const).map((value) => ({ value, label: t(`booking.status.${value}`) }))}
          selected={values.infections}
          onChange={(chosen) => set("infections", chooseInfections(values.infections, chosen))}
          error={message("infections")}
        />
        {refused.length > 0 && (
          <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div className="min-w-0 space-y-2">
              <p>{t("booking.errors.infections", { list: new Intl.ListFormat(locale, { type: "disjunction" }).format(refused) })}</p>
              <Link to="/see-all-clinic" className="inline-block font-semibold underline">
                {t("clinic.public.browse")}
              </Link>
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectInput {...step} name="access" label={t("booking.accessLabel")} empty={noAnswer}
            options={ACCESS_TYPES.map((value) => ({ value, label: t(`booking.accessTypes.${value}`) }))} />
          <SelectInput {...step} name="mobility" label={t("booking.mobilityLabel")} empty={noAnswer}
            options={MOBILITY_TYPES.map((value) => ({ value, label: t(`booking.mobilityTypes.${value}`) }))} />
          <TextInput {...step} name="dryWeight" label={t("booking.dryWeightLabel")} inputMode="decimal" maxLength={5} autoComplete="off" />
          <SelectInput {...step} name="sessionsPerWeek" label={t("booking.sessionsLabel")} empty={noAnswer}
            options={[1, 2, 3, 4, 5, 6, 7].map((count) => ({ value: String(count), label: new Intl.NumberFormat(locale).format(count) }))} />
        </div>
        <TextInput {...step} name="allergies" label={t("booking.allergiesLabel")} maxLength={500} autoComplete="off" />
        <ChoicePills
          label={t("booking.insurance")}
          options={(["ehic", "ghic"] as const).map((value) => ({ value, label: t(`booking.cards.${value}`) }))}
          selected={values.insurance}
          onChange={(value) => set("insurance", value)}
        />
      </Section>

      <Section title={t("booking.homeClinic")} text={t("booking.homeClinicText")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput {...step} name="homeClinic" label={t("booking.homeClinicName")} maxLength={200} />
          <TextInput {...step} name="consultant" label={t("booking.consultant")} maxLength={200} />
          <SelectInput {...step} name="homeCountry" label={t("booking.homeCountry")} empty={t("clinic.form.selectCountry")}
            options={countries.map(({ code, label }) => ({ value: code, label }))} />
        </div>
      </Section>

      <Section title={t("booking.report")} text={t("booking.reportText")}>
        <FilePicker
          label={t("booking.chooseReport")}
          hint={t("upload.documentHint")}
          rules={DOCUMENT_RULES}
          multiple
          onPick={(files) => set("reports", [...values.reports, ...files])}
        />
        <Problem>{message("reports") && t("booking.errors.reports", { max: maxReports })}</Problem>
        {values.reports.length > 0 && (
          <ul className="space-y-2">
            {values.reports.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700">
                <FileText size={16} className="shrink-0 text-sky-500" />
                <span className="min-w-0 flex-1 break-all">{file.name}</span>
                <button
                  type="button"
                  aria-label={t("booking.removeReport", { name: file.name })}
                  onClick={() => set("reports", values.reports.filter((_, other) => other !== index))}
                  className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

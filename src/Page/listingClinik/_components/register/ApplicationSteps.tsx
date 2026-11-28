import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileCheck2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import ChoicePills from "../../../../components/form/ChoicePills";
import CountrySelect from "../../../../components/form/CountrySelect";
import FilePicker from "../../../../components/form/FilePicker";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import LegalConsentCheckbox from "../../../../components/legal/LegalConsentCheckbox";
import { getApiErrorField } from "../../../../lib/authApi";
import {
  DOCUMENT_RULES,
  INFECTIONS,
  TREATMENT_CODES,
  registerClinic,
  useClinicAction,
  type Infection,
  type TreatmentCode,
} from "../../../../lib/clinicPortalApi";
import { internationalPhone } from "../../../../lib/countries";
import { errorMessage } from "../../../../lib/errorMessage";
import { useAuthStore } from "../../../../store/authStore";

type TextField =
  | "clinic_name" | "clinic_group" | "contact_person" | "phone_number" | "total_beds"
  | "country" | "city" | "address" | "facility_license_number" | "accreditation_authority";
type Errors = Partial<Record<TextField | "treatments" | "licence_document" | "accepted" | "compliance", string>>;

const CLINIC_FIELDS: TextField[] = [
  "clinic_name", "contact_person", "phone_number", "total_beds", "country", "city", "address",
];

type Props = { step: 2 | 3; onStep: (step: 2 | 3) => void };

/** Steps 2 and 3: the clinic and its licence. Nothing is lost when going back. */
const ApplicationSteps = ({ step, onStep }: Props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState<Record<TextField, string>>({
    clinic_name: "", clinic_group: "", contact_person: user?.full_name ?? "", phone_number: "",
    total_beds: "", country: "", city: "", address: "", facility_license_number: "", accreditation_authority: "",
  });
  const [infections, setInfections] = useState<Infection[]>([]);
  const [treatments, setTreatments] = useState<TreatmentCode[]>([]);
  const [licence, setLicence] = useState<File | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [compliance, setCompliance] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const register = useClinicAction(registerClinic);

  const clear = (field: keyof Errors) => setErrors((current) => ({ ...current, [field]: undefined }));
  const set = (field: TextField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    clear(field);
  };

  const check = (fields: TextField[]): Errors => {
    const found: Errors = {};
    fields.forEach((field) => {
      if (!form[field].trim()) found[field] = t("validation.required");
    });
    return found;
  };

  const validateClinic = () => {
    const found = check(CLINIC_FIELDS);
    if (!found.phone_number && !/^\+?[0-9 ()-]{6,20}$/.test(form.phone_number.trim()))
      found.phone_number = t("validation.phoneInvalid");
    if (!found.total_beds && !(Number(form.total_beds) >= 1 && Number(form.total_beds) <= 1000))
      found.total_beds = t("validation.bedsRange");
    if (!treatments.length) found.treatments = t("validation.chooseOne");
    setErrors(found);
    return !Object.keys(found).length;
  };

  const validateLicence = () => {
    const found = check(["facility_license_number"]);
    if (!licence) found.licence_document = t("validation.documentRequired");
    if (!accepted) found.accepted = t("validation.acceptLegal");
    if (!compliance) found.compliance = t("validation.acceptCompliance");
    setErrors(found);
    return !Object.keys(found).length;
  };

  const submit = () => {
    if (!validateLicence() || !licence) return;
    register.mutate(
      {
        ...form,
        phone_number: internationalPhone(form.phone_number, form.country),
        accepted_infectious: infections,
        treatments,
        licence_document: licence,
        privacy_and_terms_accepted: accepted,
        compliance_confirmed: compliance,
      },
      {
        onSuccess: () => navigate("/clinic-dashboard", { state: { justRegistered: true } }),
        onError: (error) => {
          const field = getApiErrorField<string>(error, "field") as keyof Errors | undefined;
          if (!field) return;
          setErrors({ [field]: errorMessage(error, "") });
          if (field === "treatments" || CLINIC_FIELDS.includes(field as TextField)) onStep(2);
        },
      }
    );
  };

  const textInput = (field: TextField, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <FormField label={label} error={errors[field]}>
      {(id) => (
        <input
          id={id}
          value={form[field]}
          onChange={(e) => set(field, e.target.value)}
          className={inputClassName(!!errors[field])}
          {...extra}
        />
      )}
    </FormField>
  );

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 3) submit();
        else if (validateClinic()) onStep(3);
      }}
    >
      {step === 2 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {textInput("clinic_name", t("clinic.form.name"), { autoComplete: "organization" })}
            {textInput("clinic_group", t("clinic.form.group"))}
            <FormField label={t("clinic.form.country")} error={errors.country}>
              {(id) => (
                <CountrySelect id={id} value={form.country} onChange={(value) => set("country", value)} hasError={!!errors.country} />
              )}
            </FormField>
            {textInput("city", t("clinic.form.city"), { autoComplete: "address-level2" })}
          </div>
          {textInput("address", t("clinic.form.address"), { autoComplete: "street-address" })}
          <div className="grid gap-4 sm:grid-cols-3">
            {textInput("contact_person", t("clinic.form.contactPerson"), { autoComplete: "name" })}
            {textInput("phone_number", t("clinic.form.phone"), { type: "tel", autoComplete: "tel" })}
            {textInput("total_beds", t("clinic.form.beds"), { type: "number", min: 1, max: 1000, inputMode: "numeric" })}
          </div>
          <ChoicePills
            label={t("clinic.form.treatments")}
            options={TREATMENT_CODES.map((value) => ({ value, label: t(`account.bookings.treatments.${value}`) }))}
            selected={treatments}
            onChange={(value) => {
              setTreatments(value);
              clear("treatments");
            }}
            error={errors.treatments}
          />
          <ChoicePills
            label={t("clinic.form.infections")}
            options={INFECTIONS.map((value) => ({ value, label: t(`clinic.infections.${value}`) }))}
            selected={infections}
            onChange={setInfections}
          />
        </>
      )}

      {step === 3 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {textInput("facility_license_number", t("clinic.form.licenceNumber"))}
            {textInput("accreditation_authority", t("clinic.form.accreditation"))}
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium text-gray-700">{t("clinic.form.licenceDocument")}</p>
            <FilePicker
              label={licence?.name ?? t("clinic.form.chooseDocument")}
              hint={t("upload.documentHint")}
              rules={DOCUMENT_RULES}
              error={errors.licence_document}
              onPick={([file]) => {
                setLicence(file);
                clear("licence_document");
              }}
            />
          </div>
          <LegalConsentCheckbox
            audience="clinic"
            checked={accepted}
            onChange={(checked) => {
              setAccepted(checked);
              clear("accepted");
            }}
            error={errors.accepted}
          />
          <div>
            <label className="flex items-start gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={compliance}
                onChange={(e) => {
                  setCompliance(e.target.checked);
                  clear("compliance");
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
              />
              {t("clinic.form.compliance")}
            </label>
            {errors.compliance && <p className="mt-1 text-xs text-red-500">{errors.compliance}</p>}
          </div>
        </>
      )}

      {register.isError && !getApiErrorField(register.error, "field") && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {errorMessage(register.error, t("clinic.register.failed"))}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
        {step === 3 ? (
          <button
            type="button"
            onClick={() => onStep(2)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
          >
            <ArrowLeft size={15} className="rtl:rotate-180" /> {t("clinic.register.back")}
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={register.isPending}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${
            step === 3 ? "bg-emerald-600 hover:bg-emerald-700" : "bg-sky-500 hover:bg-sky-600"
          }`}
        >
          {step === 2 ? (
            <>
              {t("clinic.register.continue")} <ArrowRight size={15} className="rtl:rotate-180" />
            </>
          ) : (
            <>
              <FileCheck2 size={15} /> {register.isPending ? t("clinic.register.submitting") : t("clinic.register.submit")}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ApplicationSteps;

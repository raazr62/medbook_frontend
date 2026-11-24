import { useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import ChoicePills from "../../../../components/form/ChoicePills";
import CountrySelect from "../../../../components/form/CountrySelect";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import { getApiErrorField } from "../../../../lib/authApi";
import {
  INFECTIONS,
  updateClinic,
  useClinicAction,
  type ClinicDetailsInput,
  type MyClinic,
} from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { useLiveEditGuard } from "./liveEdit";
import { Alert, Button, Card } from "./ui";

const LISTS = {
  facilities: ["multilingual", "wifi", "privateRooms", "tv", "nephrologist", "wheelchair", "meals", "parking", "transfer"],
  insurances: ["ehic", "ghic", "allianz", "bupa", "cigna", "axa"],
  payment_methods: ["card", "cash", "bank", "insurance"],
} as const;
type ListName = keyof typeof LISTS;

const toForm = (clinic: MyClinic) => ({
  clinic_name: clinic.clinic_name,
  clinic_group: clinic.clinic_group ?? "",
  contact_person: clinic.contact_person,
  phone_number: clinic.phone_number,
  total_beds: clinic.total_beds ? String(clinic.total_beds) : "",
  title: clinic.profile.title ?? "",
  description: clinic.profile.description ?? "",
  country: clinic.profile.country ?? "",
  city: clinic.profile.city ?? "",
  address: clinic.profile.address ?? "",
  latitude: clinic.profile.latitude ?? "",
  longitude: clinic.profile.longitude ?? "",
  distance_from_city_center: clinic.profile.distance_from_city_center ?? "",
  accepted_infectious: clinic.accepted_infectious,
  facilities: clinic.profile.facilities,
  insurances: clinic.profile.insurances,
  payment_methods: clinic.profile.payment_methods,
});
type Form = ReturnType<typeof toForm>;
type TextField = { [K in keyof Form]: Form[K] extends string ? K : never }[keyof Form];

const REQUIRED: TextField[] = ["clinic_name", "contact_person", "phone_number", "total_beds", "country", "city", "address"];

export default function ClinicProfileForm({ clinic }: { clinic: MyClinic }) {
  const { t } = useTranslation();
  const guard = useLiveEditGuard();
  const [form, setForm] = useState<Form>(() => toForm(clinic));
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [extra, setExtra] = useState<Record<ListName, string>>({ facilities: "", insurances: "", payment_methods: "" });
  const [saved, setSaved] = useState(false);
  const save = useClinicAction(updateClinic);

  const original = toForm(clinic);
  const changed = (Object.keys(form) as (keyof Form)[]).filter(
    (key) => JSON.stringify(form[key]) !== JSON.stringify(original[key])
  );

  const set = <K extends keyof Form>(field: K, value: Form[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSaved(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    REQUIRED.forEach((field) => {
      if (!form[field].trim()) found[field] = t("validation.required");
    });
    setErrors(found);
    if (Object.keys(found).length || !changed.length) return;

    // Only what changed is sent; empty coordinates are cleared.
    const input = Object.fromEntries(
      changed.map((key) => [key, (key === "latitude" || key === "longitude") && !form[key] ? null : form[key]])
    ) as ClinicDetailsInput;
    guard(() =>
      save.mutate(input, {
        onSuccess: () => setSaved(true),
        onError: (error) => {
          const field = getApiErrorField<string>(error, "field") as keyof Form | undefined;
          if (field && field in form) setErrors({ [field]: errorMessage(error, "") });
        },
      })
    );
  };

  const text = (field: TextField, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <FormField label={label} error={errors[field]}>
      {(id) => (
        <input id={id} value={form[field]} onChange={(e) => set(field, e.target.value)}
          className={inputClassName(!!errors[field])} {...props} />
      )}
    </FormField>
  );

  const addExtra = (name: ListName) => {
    const value = extra[name].trim();
    if (value && !form[name].includes(value)) set(name, [...form[name], value]);
    setExtra((current) => ({ ...current, [name]: "" }));
  };

  const listField = (name: ListName) => {
    // English text is stored; the labels of the suggestions are translated.
    const suggestions = LISTS[name].map((key) => ({
      value: t(`clinic.lists.${name}.${key}` as never, { lng: "en" }) as string,
      label: t(`clinic.lists.${name}.${key}` as never) as string,
    }));
    const custom = form[name].filter((value) => !suggestions.some((option) => option.value === value));
    return (
      <div>
        <ChoicePills
          label={t(`clinic.form.${name}`)}
          options={[...suggestions, ...custom.map((value) => ({ value, label: value }))]}
          selected={form[name]}
          onChange={(value) => set(name, value)}
        />
        <div className="mt-2 flex max-w-sm gap-2">
          <input
            value={extra[name]}
            onChange={(e) => setExtra((current) => ({ ...current, [name]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addExtra(name);
              }
            }}
            placeholder={t("clinic.form.addOther")}
            aria-label={`${t(`clinic.form.${name}`)}: ${t("clinic.form.addOther")}`}
            maxLength={255}
            className={inputClassName(false, "!py-2 text-xs")}
          />
          <Button tone="soft" className="!px-3 !py-2" onClick={() => addExtra(name)} aria-label={t("clinic.form.add")}>
            <Plus size={15} />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <Card title={t("clinic.profile.about")} text={t("clinic.profile.aboutText")}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {text("clinic_name", t("clinic.form.name"))}
            {text("clinic_group", t("clinic.form.group"))}
          </div>
          {text("title", t("clinic.form.title"))}
          <FormField label={t("clinic.form.description")} error={errors.description}>
            {(id) => (
              <textarea id={id} rows={5} maxLength={5000} value={form.description}
                onChange={(e) => set("description", e.target.value)} className={inputClassName(!!errors.description)} />
            )}
          </FormField>
        </div>
      </Card>

      <Card title={t("clinic.profile.contact")}>
        <div className="grid gap-4 sm:grid-cols-3">
          {text("contact_person", t("clinic.form.contactPerson"))}
          {text("phone_number", t("clinic.form.phone"), { type: "tel" })}
          {text("total_beds", t("clinic.form.beds"), { type: "number", min: 1, max: 1000 })}
        </div>
      </Card>

      <Card title={t("clinic.profile.location")}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("clinic.form.country")} error={errors.country}>
              {(id) => <CountrySelect id={id} value={form.country} onChange={(value) => set("country", value)} hasError={!!errors.country} />}
            </FormField>
            {text("city", t("clinic.form.city"))}
          </div>
          {text("address", t("clinic.form.address"))}
          <div className="grid gap-4 sm:grid-cols-3">
            {text("distance_from_city_center", t("clinic.form.distance"))}
            {text("latitude", t("clinic.form.latitude"), { inputMode: "decimal", dir: "ltr" })}
            {text("longitude", t("clinic.form.longitude"), { inputMode: "decimal", dir: "ltr" })}
          </div>
        </div>
      </Card>

      <Card title={t("clinic.profile.offers")}>
        <div className="space-y-6">
          <ChoicePills
            label={t("clinic.form.infections")}
            options={INFECTIONS.map((value) => ({ value, label: t(`clinic.infections.${value}`) }))}
            selected={form.accepted_infectious}
            onChange={(value) => set("accepted_infectious", value)}
          />
          {listField("facilities")}
          {listField("insurances")}
          {listField("payment_methods")}
        </div>
      </Card>

      {save.isError && <Alert tone="error">{errorMessage(save.error, t("clinic.saveFailed"))}</Alert>}
      {saved && !changed.length && <Alert tone="success">{t("clinic.saved")}</Alert>}

      {changed.length > 0 && (
        <div className="sticky bottom-3 z-10 flex flex-wrap justify-end gap-2 rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-lg backdrop-blur">
          <Button tone="soft" onClick={() => setForm(original)}>
            <X size={15} /> {t("clinic.discard")}
          </Button>
          <Button type="submit" disabled={save.isPending}>
            <Save size={15} /> {save.isPending ? t("clinic.saving") : t("clinic.save")}
          </Button>
        </div>
      )}
    </form>
  );
}

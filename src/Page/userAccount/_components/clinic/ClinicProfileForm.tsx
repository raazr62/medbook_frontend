import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import ChoicePills from "../../../../components/form/ChoicePills";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import { INFECTIONS, type MyClinic } from "../../../../lib/clinicPortalApi";
import ClinicFormFooter from "./ClinicFormFooter";
import { Button, Card } from "../../../../components/common/ui";
import { useClinicForm, type TextKey } from "./useClinicForm";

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
  accepted_infectious: clinic.accepted_infectious,
  facilities: clinic.profile.facilities,
  insurances: clinic.profile.insurances,
  payment_methods: clinic.profile.payment_methods,
});
type Form = ReturnType<typeof toForm>;

const REQUIRED: TextKey<Form>[] = ["clinic_name", "contact_person", "phone_number", "total_beds"];

export default function ClinicProfileForm({ clinic }: { clinic: MyClinic }) {
  const { t } = useTranslation();
  const { form, errors, set, submit, changed, save, saved, discard } = useClinicForm<Form>(clinic, { toForm, required: REQUIRED });
  const [extra, setExtra] = useState<Record<ListName, string>>({ facilities: "", insurances: "", payment_methods: "" });

  const text = (field: TextKey<Form>, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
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

      <ClinicFormFooter save={save} saved={saved} discard={discard} isChanged={changed.length > 0} />
    </form>
  );
}

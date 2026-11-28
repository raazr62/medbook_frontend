import { useTranslation } from "react-i18next";
import CountrySelect from "../../../../components/form/CountrySelect";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import type { MyClinic } from "../../../../lib/clinicPortalApi";
import { toCoordinate, toPosition } from "../../../../lib/position";
import ClinicFormFooter from "./ClinicFormFooter";
import LocationPicker from "./LocationPicker";
import { Card } from "../../../../components/common/ui";
import { useClinicForm, type TextKey } from "./useClinicForm";

const toForm = ({ profile }: MyClinic) => ({
  country: profile.country ?? "",
  city: profile.city ?? "",
  address: profile.address ?? "",
  distance_from_city_center: profile.distance_from_city_center ?? "",
  latitude: profile.latitude ?? "",
  longitude: profile.longitude ?? "",
});
type Form = ReturnType<typeof toForm>;

/** Address and map pin: what patients see under "Clinic Location". */
export default function ClinicLocation({ clinic }: { clinic: MyClinic }) {
  const { t } = useTranslation();
  const { form, errors, set, setFields, submit, changed, ...footer } = useClinicForm<Form>(clinic, {
    toForm,
    required: ["country", "city", "address"],
    nullable: ["latitude", "longitude"],
    validate: ({ latitude, longitude }) =>
      !latitude.trim() && !longitude.trim()
        ? {}
        : toPosition(latitude, longitude)
          ? {}
          : { [toPosition(latitude, 0) ? "longitude" : "latitude"]: t("clinic.location.badCoordinate") },
  });

  const text = (field: TextKey<Form>, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <FormField label={label} error={errors[field]}>
      {(id) => (
        <input id={id} value={form[field]} onChange={(e) => set(field, e.target.value)}
          className={inputClassName(!!errors[field])} {...props} />
      )}
    </FormField>
  );

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <Card title={t("clinic.location.address")} text={t("clinic.location.addressText")}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("clinic.form.country")} error={errors.country}>
              {(id) => <CountrySelect id={id} value={form.country} onChange={(value) => set("country", value)} hasError={!!errors.country} />}
            </FormField>
            {text("city", t("clinic.form.city"), { maxLength: 100 })}
          </div>
          {text("address", t("clinic.form.address"), { maxLength: 255 })}
          {text("distance_from_city_center", t("clinic.form.distance"), { maxLength: 100 })}
        </div>
      </Card>

      <Card title={t("clinic.location.map")} text={t("clinic.location.mapText")}>
        <div className="space-y-4">
          <LocationPicker
            position={toPosition(form.latitude, form.longitude)}
            address={[form.address, form.city, form.country].filter(Boolean).join(", ")}
            onChange={(position) =>
              setFields(
                position
                  ? { latitude: toCoordinate(position.lat), longitude: toCoordinate(position.lng) }
                  : { latitude: "", longitude: "" }
              )
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {text("latitude", t("clinic.form.latitude"), { inputMode: "decimal", dir: "ltr" })}
            {text("longitude", t("clinic.form.longitude"), { inputMode: "decimal", dir: "ltr" })}
          </div>
        </div>
      </Card>

      <ClinicFormFooter {...footer} isChanged={changed.length > 0} />
    </form>
  );
}

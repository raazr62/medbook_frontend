import { useTranslation } from "react-i18next";
import { COUNTRIES, countryLabel } from "../../lib/countries";
import { inputClassName } from "./inputClassName";

type Props = {
  id: string;
  value: string;
  onChange: (country: string) => void;
  hasError?: boolean;
};

/** Country list in the user's language; stores the English name. */
export default function CountrySelect({ id, value, onChange, hasError }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const known = COUNTRIES.some((country) => country.name === value);
  const options = COUNTRIES.map((country) => ({
    name: country.name,
    label: countryLabel(country.code, country.name, locale),
  })).sort((a, b) => a.label.localeCompare(b.label, locale));

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputClassName(hasError, "cursor-pointer bg-white")}
    >
      <option value="">{t("clinic.form.selectCountry")}</option>
      {value && !known && <option value={value}>{value}</option>}
      {options.map((option) => (
        <option key={option.name} value={option.name}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

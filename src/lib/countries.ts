/** Countries a clinic can register in. English names are stored; labels are localised. */
export type Country = { code: string; name: string; dial: string };

export const COUNTRIES: Country[] = [
  { code: "AU", name: "Australia", dial: "+61" },
  { code: "BD", name: "Bangladesh", dial: "+880" },
  { code: "CA", name: "Canada", dial: "+1" },
  { code: "FR", name: "France", dial: "+33" },
  { code: "DE", name: "Germany", dial: "+49" },
  { code: "GR", name: "Greece", dial: "+30" },
  { code: "IN", name: "India", dial: "+91" },
  { code: "ID", name: "Indonesia", dial: "+62" },
  { code: "IT", name: "Italy", dial: "+39" },
  { code: "KW", name: "Kuwait", dial: "+965" },
  { code: "MY", name: "Malaysia", dial: "+60" },
  { code: "PT", name: "Portugal", dial: "+351" },
  { code: "QA", name: "Qatar", dial: "+974" },
  { code: "SA", name: "Saudi Arabia", dial: "+966" },
  { code: "SG", name: "Singapore", dial: "+65" },
  { code: "ES", name: "Spain", dial: "+34" },
  { code: "TH", name: "Thailand", dial: "+66" },
  { code: "TR", name: "Turkey", dial: "+90" },
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "US", name: "United States", dial: "+1" },
];

/** Country name in the given language, e.g. ("ES", "fr") -> "Espagne". */
export const countryLabel = (code: string, fallback: string, locale: string) => {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? fallback;
  } catch {
    return fallback;
  }
};

/** "091 234 567" in Singapore -> "+6591234567". Numbers typed with "+" are kept. */
export const internationalPhone = (phone: string, countryName: string) => {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  const dial = COUNTRIES.find((country) => country.name === countryName)?.dial ?? "";
  return `${dial}${digits.replace(/^0+/, "")}`;
};

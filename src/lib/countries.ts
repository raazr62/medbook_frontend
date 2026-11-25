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

let names: { locale: string; display: Intl.DisplayNames } | null = null;

/** Country name in the given language, e.g. ("ES", "fr") -> "Espagne". */
export const countryLabel = (code: string, fallback: string, locale: string) => {
  try {
    if (!names || names.locale !== locale)
      names = { locale, display: new Intl.DisplayNames([locale], { type: "region" }) };
    return names.display.of(code) ?? fallback;
  } catch {
    return fallback;
  }
};

/** Every country a patient can come from (ISO 3166 codes). */
const ALL_CODES = (
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC " +
  "CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA " +
  "GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG " +
  "KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT " +
  "MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS " +
  "RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW " +
  "TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");

/** All countries, named and sorted in the given language. */
export const allCountries = (locale: string) =>
  ALL_CODES.map((code) => ({ code, label: countryLabel(code, code, locale) })).sort((a, b) =>
    a.label.localeCompare(b.label, locale)
  );

/** "091 234 567" in Singapore -> "+6591234567". Numbers typed with "+" are kept. */
export const internationalPhone = (phone: string, countryName: string) => {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  const dial = COUNTRIES.find((country) => country.name === countryName)?.dial ?? "";
  return `${dial}${digits.replace(/^0+/, "")}`;
};

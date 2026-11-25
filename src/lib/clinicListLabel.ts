import type { TFunction } from "i18next";
import en from "../i18n/locales/en.json";

/** English text of every option we offer clinics -> its translation key. */
const KNOWN = new Map<string, string>([
  ...Object.entries(en.clinic.lists).flatMap(([list, options]) =>
    Object.entries(options).map(([key, text]) => [text, `clinic.lists.${list}.${key}`] as const)
  ),
  ...Object.keys(en.clinic.public.payments).map((name) => [name, `clinic.public.payments.${name}`] as const),
]);

/** Facilities, insurances and payment methods. A clinic's own words stay as they are. */
export const clinicListLabel = (text: string, t: TFunction) => {
  const key = KNOWN.get(text.trim());
  return key ? (t(key as never) as string) : text;
};

/** "0.6 km from the city center" in the visitor's language. */
export const distanceLabel = (text: string, t: TFunction) => {
  const km = text.match(/^\s*(\d+(?:[.,]\d+)?)\s*km from the city cent(?:er|re)\s*$/i)?.[1];
  return km ? t("clinic.public.fromCenter", { km }) : text;
};

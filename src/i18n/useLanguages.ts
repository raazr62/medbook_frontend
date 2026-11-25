import { useQuery } from "@tanstack/react-query";
import { getLanguages, type LanguageItem } from "../lib/cmsApi";
import { DEFAULT_LANGUAGE, hasTranslation } from ".";

export type PickerLanguage = { code: string; label: string };

const FALLBACK: LanguageItem[] = [{ id: 0, code: DEFAULT_LANGUAGE, name: "English", native_name: "English" }];

/**
 * Languages for the picker: switched on by an admin (Language.is_active) and
 * with a translation file.
 */
export const useLanguages = () => {
  const query = useQuery({
    queryKey: ["languages"],
    queryFn: getLanguages,
    staleTime: 60 * 60 * 1000,
  });

  const source = query.data?.length ? query.data : FALLBACK;
  const languages: PickerLanguage[] = source
    .filter(({ code }) => hasTranslation(code))
    .map((lang) => ({ code: lang.code, label: lang.native_name || lang.name }));

  return { ...query, languages };
};

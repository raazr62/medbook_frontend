import { useQuery } from "@tanstack/react-query";
import { getLanguages, type LanguageItem } from "../lib/cmsApi";
import { DEFAULT_LANGUAGE, hasTranslation } from ".";

export type PickerLanguage = {
  code: string;
  label: string;
  translated: boolean;
};

const FALLBACK: LanguageItem[] = [{ id: 0, code: DEFAULT_LANGUAGE, name: "English", native_name: "English" }];

/**
 * Languages for the picker. Admins switch languages on/off in the dashboard
 * (Language.is_active). In production only languages that have a translation
 * file are offered; in development all active ones are listed so untranslated
 * ones can be tested.
 */
export const useLanguages = () => {
  const query = useQuery({
    queryKey: ["languages"],
    queryFn: getLanguages,
    staleTime: 60 * 60 * 1000,
  });

  const source = query.data?.length ? query.data : FALLBACK;
  const languages: PickerLanguage[] = source
    .map((lang) => ({
      code: lang.code,
      label: lang.native_name || lang.name,
      translated: hasTranslation(lang.code),
    }))
    .filter((lang) => lang.translated || import.meta.env.DEV);

  return { ...query, languages };
};

/**
 * Translations (react-i18next). See docs/i18n.md for how to add text.
 *
 * - English is bundled and is the fallback for any missing key.
 * - Other languages live in ./locales/<code>.json and are downloaded only
 *   when chosen.
 * - The chosen language is remembered, sets <html lang dir>, and is sent to
 *   the API as Accept-Language.
 */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";

export const DEFAULT_LANGUAGE = "en";
const STORAGE_KEY = "medbook.language";
const RTL_LANGUAGES = new Set(["ar", "ur", "fa", "he", "ps", "sd", "ug", "yi", "ckb", "dv"]);

// Every non-English locale file becomes its own lazily loaded chunk.
const localeLoaders = import.meta.glob<{ default: Record<string, unknown> }>([
  "./locales/*.json",
  "!./locales/en.json",
]);

const loaderFor = (code: string) => localeLoaders[`./locales/${code}.json`];

/** Languages that have a translation file (English included). */
export const hasTranslation = (code: string) => code === DEFAULT_LANGUAGE || Boolean(loaderFor(code));

export const isRtl = (code: string) => RTL_LANGUAGES.has(code.split("-")[0].toLowerCase());

/** The language whose text is actually on screen (falls back to English). */
export const currentLanguage = () => i18n.resolvedLanguage || DEFAULT_LANGUAGE;

const readStoredLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const applyToDocument = () => {
  const code = currentLanguage();
  document.documentElement.lang = code;
  // Only flip to right-to-left when that language's text is really shown.
  document.documentElement.dir = isRtl(code) ? "rtl" : "ltr";
};

/** Switch language: load its file if needed, remember the choice. */
export const changeLanguage = async (code: string) => {
  const loader = loaderFor(code);
  if (loader && !i18n.hasResourceBundle(code, "translation")) {
    try {
      const messages = await loader();
      i18n.addResourceBundle(code, "translation", messages.default, true, true);
    } catch {
      // Network or chunk error: English stays on screen.
    }
  }
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  await i18n.changeLanguage(code);
};

i18n.on("languageChanged", applyToDocument);

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  lowerCaseLng: true, // "zh-hans", as in the file names and the API
  interpolation: { escapeValue: false }, // React already escapes
});

const stored = readStoredLanguage();
if (!stored || stored === DEFAULT_LANGUAGE) applyToDocument();
/** The saved language is on screen from the first paint. */
export const languageReady = stored && stored !== DEFAULT_LANGUAGE ? changeLanguage(stored) : Promise.resolve();

export default i18n;

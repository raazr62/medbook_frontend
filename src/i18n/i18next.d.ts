// Type-checks translation keys: t("auth.signIn.title") is checked against
// en.json, so a typo or a removed key fails `tsc`.
import "i18next";
import type en from "./locales/en.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof en };
  }
}

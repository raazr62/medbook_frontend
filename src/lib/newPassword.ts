import type { TFunction } from "i18next";

export const MIN_PASSWORD = 8;

export type NewPassword = { password: string; confirm: string };

/** What is wrong with a new password and its repetition. */
export const newPasswordErrors = ({ password, confirm }: NewPassword, t: TFunction): Partial<NewPassword> => {
  const errors: Partial<NewPassword> = {};
  if (!password) errors.password = t("validation.passwordRequired");
  else if (password.length < MIN_PASSWORD) errors.password = t("validation.passwordMin", { count: MIN_PASSWORD });
  if (!confirm) errors.confirm = t("validation.confirmPasswordRequired");
  else if (confirm !== password) errors.confirm = t("validation.passwordsDontMatch");
  return errors;
};

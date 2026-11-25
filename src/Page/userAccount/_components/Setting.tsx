import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { Alert, Button } from "../../../components/common/ui";
import FormField from "../../../components/form/FormField";
import PasswordInput from "../../../components/form/PasswordInput";
import { changePassword } from "../../../lib/authApi";
import { errorMessage } from "../../../lib/errorMessage";
import { newPasswordErrors, type NewPassword } from "../../../lib/newPassword";
import { useAuthStore } from "../../../store/authStore";

type Values = NewPassword & { current: string };
const EMPTY: Values = { current: "", password: "", confirm: "" };

/** Change the password of the signed-in account. */
export default function Setting() {
  const { t } = useTranslation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Values>>({});

  const change = useMutation({
    mutationFn: () =>
      changePassword({ oldPassword: form.current, newPassword: form.password, confirmPassword: form.confirm }, accessToken!),
    onSuccess: () => setForm(EMPTY),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Partial<Values> = newPasswordErrors(form, t);
    if (!form.current) found.current = t("validation.passwordRequired");
    setErrors(found);
    change.reset();
    if (!Object.keys(found).length) change.mutate();
  };

  const field = (name: keyof Values, label: string, autoComplete: string) => (
    <FormField label={label} error={errors[name]}>
      {(id) => (
        <PasswordInput
          id={id}
          autoComplete={autoComplete}
          value={form[name]}
          onChange={(e) => {
            setForm((current) => ({ ...current, [name]: e.target.value }));
            setErrors((current) => ({ ...current, [name]: undefined }));
          }}
          hasError={Boolean(errors[name])}
          className="bg-white"
        />
      )}
    </FormField>
  );

  return (
    <div className="rounded-xl bg-gray-100 p-7">
      <h2 className="mb-1 text-base font-semibold text-gray-800">{t("account.setting.title")}</h2>
      <p className="mb-5 text-sm text-gray-500">{t("account.setting.subtitle")}</p>

      <form onSubmit={submit} noValidate className="flex w-full max-w-sm flex-col gap-4">
        {change.isSuccess && <Alert tone="success">{t("account.setting.saved")}</Alert>}
        {change.isError && <Alert tone="error">{errorMessage(change.error, t("account.setting.failed"))}</Alert>}
        {field("current", t("account.setting.currentPassword"), "current-password")}
        {field("password", t("account.setting.newPassword"), "new-password")}
        {field("confirm", t("account.setting.confirmPassword"), "new-password")}
        <Button type="submit" disabled={change.isPending}>
          {change.isPending ? t("account.setting.saving") : t("account.setting.save")}
        </Button>
      </form>
    </div>
  );
}

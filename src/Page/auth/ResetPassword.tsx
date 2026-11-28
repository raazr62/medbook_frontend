import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import FormField from "../../components/form/FormField";
import PasswordInput from "../../components/form/PasswordInput";
import { resetPassword } from "../../lib/authApi";
import { useKeepNext } from "../../lib/authFlow";
import { errorMessage } from "../../lib/errorMessage";
import { newPasswordErrors, type NewPassword } from "../../lib/newPassword";
import { useAuthStore } from "../../store/authStore";

const FRAME = "flex min-h-[calc(100vh-5rem)] items-center justify-center bg-gray-50 px-4 py-8 pt-24 sm:pt-28";

export default function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const keepNext = useKeepNext();
  const [searchParams] = useSearchParams();
  const pendingVerificationEmail = useAuthStore((state) => state.pendingVerificationEmail);
  const email = searchParams.get("email") || pendingVerificationEmail || "";

  const [form, setForm] = useState<NewPassword>({ password: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<NewPassword>>({});

  const reset = useMutation({
    mutationFn: () =>
      resetPassword({ email, newPassword: form.password, confirmPassword: form.confirm, purpose: "password_reset" }),
    onSuccess: () => setTimeout(() => navigate(keepNext("/signin")), 3000),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = newPasswordErrors(form, t);
    setErrors(found);
    if (!Object.keys(found).length) reset.mutate();
  };

  if (reset.isSuccess)
    return (
      <div className={FRAME}>
        <div className="w-full max-w-md space-y-5 rounded-3xl bg-white p-6 text-center shadow-xl sm:p-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 size={36} />
          </span>
          <h2 className="text-2xl font-bold text-gray-900">{t("auth.reset.doneTitle")}</h2>
          <p className="text-sm text-gray-600">{t("auth.reset.doneText")}</p>
          <Link to={keepNext("/signin")} className="inline-block rounded-xl bg-blue-500 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-600">
            {t("auth.signIn.submit")}
          </Link>
        </div>
      </div>
    );

  const field = (name: keyof NewPassword, label: string) => (
    <FormField label={label} error={errors[name]}>
      {(id) => (
        <PasswordInput
          id={id}
          autoComplete="new-password"
          value={form[name]}
          onChange={(e) => {
            setForm((current) => ({ ...current, [name]: e.target.value }));
            setErrors((current) => ({ ...current, [name]: undefined }));
          }}
          hasError={Boolean(errors[name])}
        />
      )}
    </FormField>
  );

  return (
    <div className={FRAME}>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">{t("auth.reset.title")}</h1>
          <p className="mt-2 text-sm text-gray-600">{t("auth.reset.subtitle")}</p>
          {email && (
            <span dir="ltr" className="mt-2 inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-medium break-all text-sky-600">{email}</span>
          )}
        </div>

        {reset.isError && (
          <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-center text-xs font-medium text-red-600">
            {errorMessage(reset.error, t("auth.reset.failed"))}
          </p>
        )}

        <form onSubmit={submit} noValidate className="space-y-6">
          {field("password", t("account.setting.newPassword"))}
          {field("confirm", t("account.setting.confirmPassword"))}
          <button
            type="submit"
            disabled={reset.isPending}
            className="mt-4 w-full cursor-pointer rounded-2xl bg-blue-500 py-3.5 text-base font-semibold text-white transition-all hover:bg-blue-600 disabled:bg-blue-400"
          >
            {reset.isPending ? t("auth.reset.submitting") : t("auth.reset.submit")}
          </button>
        </form>
      </div>
    </div>
  );
}

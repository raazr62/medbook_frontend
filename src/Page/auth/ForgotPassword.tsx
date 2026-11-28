import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import FormField from "../../components/form/FormField";
import { inputClassName } from "../../components/form/inputClassName";
import { sendOtp } from "../../lib/authApi";
import { useKeepNext } from "../../lib/authFlow";
import { errorMessage } from "../../lib/errorMessage";
import { useAuthStore } from "../../store/authStore";

/** Sends a code that allows a new password. */
export default function ForgotPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const keepNext = useKeepNext();
  const setPendingVerificationEmail = useAuthStore((state) => state.setPendingVerificationEmail);
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");

  const send = useMutation({
    mutationFn: (address: string) => sendOtp({ email: address, purpose: "password_reset" }),
    onSuccess: (response, address) => {
      setPendingVerificationEmail(address);
      navigate(keepNext("/verification?purpose=password_reset"), { state: { otpExpiresIn: response.data?.otp_expires_in } });
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!address) return setProblem(t("validation.emailRequired"));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setProblem(t("validation.emailInvalid"));
    send.mutate(address);
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-8 pt-24 sm:pt-28">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">{t("auth.forgot.title")}</h1>
          <p className="mt-2 text-sm text-gray-600">{t("auth.forgot.subtitle")}</p>
        </div>

        {send.isError && (
          <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-center text-xs font-medium text-red-600">
            {errorMessage(send.error, t("auth.forgot.failed"))}
          </p>
        )}

        <form onSubmit={submit} noValidate className="space-y-5">
          <FormField label={t("common.emailAddress")} error={problem}>
            {(id) => (
              <input
                id={id}
                type="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setProblem("");
                }}
                placeholder={t("auth.signIn.emailPlaceholder")}
                className={inputClassName(Boolean(problem), "rtl:text-right")}
              />
            )}
          </FormField>

          <button
            type="submit"
            disabled={send.isPending}
            className="flex w-full cursor-pointer items-center justify-center rounded-2xl bg-blue-500 py-3.5 text-base font-semibold text-white transition-all duration-200 hover:bg-blue-600 disabled:bg-blue-400"
          >
            {send.isPending ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              t("auth.forgot.submit")
            )}
          </button>

          <div className="pt-2 text-center">
            <Link to={keepNext("/signin")} className="text-xs font-medium text-gray-500 hover:text-blue-600">
              {t("auth.forgot.back")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

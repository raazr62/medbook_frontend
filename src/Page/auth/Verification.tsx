import React, { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import OtpEntry from "../../components/auth/OtpEntry";
import FormField from "../../components/form/FormField";
import { inputClassName } from "../../components/form/inputClassName";
import { isAuthResponse, type VerifyOtpResponse } from "../../lib/authApi";
import { useCompleteAuth, useKeepNext } from "../../lib/authFlow";
import { useAuthStore } from "../../store/authStore";

type VerificationState = { message?: string; otpExpiresIn?: number } | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Verification: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const navState = useLocation().state as VerificationState;
  const completeAuth = useCompleteAuth();
  const keepNext = useKeepNext();
  const [searchParams] = useSearchParams();
  const purpose = searchParams.get("purpose") === "password_reset" ? "password_reset" : "signup";
  const pendingEmail = useAuthStore((state) => state.pendingVerificationEmail);

  const [email, setEmail] = useState(searchParams.get("email") || pendingEmail || "");
  const [emailError, setEmailError] = useState("");

  const emailIsValid = () => {
    const value = email.trim();
    const problem = !value
      ? t("validation.emailRequired")
      : EMAIL_PATTERN.test(value)
      ? ""
      : t("validation.emailInvalid");
    setEmailError(problem);
    return !problem;
  };

  const onVerified = (data: VerifyOtpResponse) => {
    if (purpose === "password_reset") {
      navigate(keepNext(`/reset-password?email=${encodeURIComponent(email.trim())}`));
    } else if (isAuthResponse(data)) {
      // A verified signup signs the user straight in.
      completeAuth(data);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-gray-50 px-4 py-8 pt-24 sm:pt-28">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">{t("auth.verification.title")}</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">{t("auth.verification.subtitle")}</p>
        </div>

        {navState?.message && (
          <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs font-semibold text-amber-800">
            {navState.message}
          </p>
        )}

        <div className="mb-6">
          <FormField label={t("common.emailAddress")} error={emailError}>
            {(id) => (
              <input
                id={id}
                type="email"
                autoComplete="email"
                placeholder={t("auth.verification.emailPlaceholder")}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                }}
                className={inputClassName(!!emailError)}
              />
            )}
          </FormField>
        </div>

        <OtpEntry
          email={email}
          purpose={purpose}
          lifetime={navState?.otpExpiresIn}
          beforeSubmit={emailIsValid}
          onVerified={onVerified}
        />
      </div>
    </div>
  );
};

export default Verification;

import React, { useState } from "react";
import { User, Building2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Trans, useTranslation } from "react-i18next";
import {
  ApiError,
  getApiErrorField,
  signup,
  type AccountType,
  type SignupPayload,
} from "../../lib/authApi";
import { ApiClientError } from "../../lib/apiClient";
import { useKeepNext } from "../../lib/authFlow";
import { useAuthStore } from "../../store/authStore";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import LegalConsentCheckbox from "../../components/legal/LegalConsentCheckbox";
import LegalLinks from "../../components/legal/LegalLinks";
import FormField from "../../components/form/FormField";
import { inputClassName } from "../../components/form/inputClassName";
import PasswordInput from "../../components/form/PasswordInput";
import { audienceForAccountType } from "../../lib/legalApi";

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  /** One consent covering every current legal document for this audience. */
  acceptedLegal: boolean;
}

interface Errors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptedLegal?: string;
}

const getAccountTypeFromQuery = (value: string | null): AccountType =>
  value === "CLINIC_OWNER" || value === "clinic_owner"
    ? "CLINIC_OWNER"
    : "PATIENT";

// Backend field name -> form field, so server errors appear under the input.
const SERVER_FIELD_MAP: Record<string, keyof Errors> = {
  full_name: "fullName",
  email: "email",
  password: "password",
  confirm_password: "confirmPassword",
  privacy_and_terms_accepted: "acceptedLegal",
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof ApiError) return error.message;
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
};

const MIN_NAME_LENGTH = 3;
const MIN_PASSWORD_LENGTH = 8;

const SignUp: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const keepNext = useKeepNext();
  const setPendingVerificationEmail = useAuthStore(
    (state) => state.setPendingVerificationEmail
  );
  const setPendingFullName = useAuthStore((state) => state.setPendingFullName);

  const accountType = getAccountTypeFromQuery(searchParams.get("account_type"));
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptedLegal: false,
  });

  const [errors, setErrors] = useState<Errors>({});

  const signupMutation = useMutation({
    mutationFn: (payload: SignupPayload) => signup(payload),
    onSuccess: (response, variables) => {
      const email = response.data.email || variables.email;
      setPendingVerificationEmail(email);
      setPendingFullName(variables.fullName);
      navigate(
        keepNext(`/verification?email=${encodeURIComponent(email)}&account_type=${accountType}&purpose=signup`),
        { state: { otpExpiresIn: response.data.otp_expires_in } }
      );
    },
    onError: (error) => {
      const field = SERVER_FIELD_MAP[getApiErrorField<string>(error, "field") || ""];
      if (field) setErrors((prev) => ({ ...prev, [field]: getErrorMessage(error, t("auth.signUp.failed")) }));
    },
  });

  // Field-level server errors are shown under their input instead of the banner.
  const serverFieldError =
    signupMutation.isError &&
    !!SERVER_FIELD_MAP[getApiErrorField<string>(signupMutation.error, "field") || ""];

  const validateForm = (): boolean => {
    const newErrors: Errors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = t("validation.fullNameRequired");
    } else if (formData.fullName.trim().length < MIN_NAME_LENGTH) {
      newErrors.fullName = t("validation.fullNameMin", { count: MIN_NAME_LENGTH });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = t("validation.emailRequired");
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t("validation.emailInvalid");
    }

    if (!formData.password) {
      newErrors.password = t("validation.passwordRequired");
    } else if (formData.password.length < MIN_PASSWORD_LENGTH) {
      newErrors.password = t("validation.passwordMin", { count: MIN_PASSWORD_LENGTH });
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = t("validation.confirmPasswordRequired");
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = t("validation.passwordsDontMatch");
    }

    if (!formData.acceptedLegal) {
      newErrors.acceptedLegal = t("validation.acceptLegal");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    signupMutation.mutate({
      ...formData,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      termAndCondition: formData.acceptedLegal,
      privacyPolicy: formData.acceptedLegal,
      accountType,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name as keyof Errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleAccountTypeChange = (value: AccountType) => {
    setSearchParams((current) => {
      current.set("account_type", value);
      return current;
    });
  };

  const isLoading = signupMutation.isPending;
  const legalAudience = audienceForAccountType(accountType);

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 pt-20 pb-6">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg p-5 sm:p-7">
        <div className="text-center mb-4">
          <h1 className="text-2xl font-semibold text-gray-900">{t("auth.signUp.title")}</h1>
          <p className="text-gray-600 mt-1 text-sm">
            {t("auth.signUp.haveAccount")}{" "}
            <Link to={keepNext("/signin")} className="text-blue-600 font-medium hover:underline">
              {t("auth.signUp.signIn")}
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-gray-100 p-1 mb-4">
          <button
            type="button"
            onClick={() => handleAccountTypeChange("PATIENT")}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
              accountType === "PATIENT"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <User size={16} />
            {t("auth.signUp.patient")}
          </button>
          <Link
            to="/list-your-clinic"
            className="flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-gray-600 hover:text-emerald-700 hover:bg-emerald-50/50 transition-all"
          >
            <Building2 size={16} className="text-emerald-600" />
            {t("auth.signUp.clinicOwner")}
          </Link>
        </div>

        {accountType === "CLINIC_OWNER" && (
          <p className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800">
            {t("auth.signUp.clinicOwnerNotice")}{" "}
            <Link to="/list-your-clinic" className="font-bold hover:underline">
              {t("auth.signUp.listYourClinic")}
            </Link>
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label={t("common.fullName")} error={errors.fullName}>
              {(id) => (
                <input
                  id={id}
                  type="text"
                  name="fullName"
                  autoComplete="name"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder={t("auth.signUp.fullNamePlaceholder")}
                  className={inputClassName(!!errors.fullName)}
                />
              )}
            </FormField>
            <FormField label={t("common.emailAddress")} error={errors.email}>
              {(id) => (
                <input
                  id={id}
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("auth.signUp.emailPlaceholder")}
                  className={inputClassName(!!errors.email)}
                />
              )}
            </FormField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label={t("common.password")} error={errors.password}>
              {(id) => (
                <PasswordInput
                  id={id}
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t("auth.signUp.passwordPlaceholder")}
                  hasError={!!errors.password}
                />
              )}
            </FormField>
            <FormField label={t("auth.signUp.confirmPassword")} error={errors.confirmPassword}>
              {(id) => (
                <PasswordInput
                  id={id}
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t("auth.signUp.confirmPasswordPlaceholder")}
                  hasError={!!errors.confirmPassword}
                />
              )}
            </FormField>
          </div>

          <LegalConsentCheckbox
            audience={legalAudience}
            checked={formData.acceptedLegal}
            onChange={(checked) => {
              setFormData((prev) => ({ ...prev, acceptedLegal: checked }));
              setErrors((prev) => ({ ...prev, acceptedLegal: undefined }));
            }}
            error={errors.acceptedLegal}
          />

          {signupMutation.isError && !serverFieldError && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">
              {getErrorMessage(signupMutation.error, t("auth.signUp.failed"))}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-2xl transition-all duration-200 flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              t("auth.signUp.submit")
            )}
          </button>
        </form>

        {/* Alternative to the form; kept compact so the whole page fits on screen. */}
        {accountType === "PATIENT" && (
          <>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-3 text-gray-500">{t("common.or")}</span>
              </div>
            </div>
            <GoogleSignInButton accountType="PATIENT" text="signup_with" />
            <p className="mt-2 text-center text-[11px] leading-snug text-gray-500">
              <Trans i18nKey="auth.signUp.googleConsent" components={{ legal: <LegalLinks audience={legalAudience} /> }} />
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default SignUp;

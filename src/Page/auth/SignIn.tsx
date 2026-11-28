import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  ApiError,
  getApiErrorCode,
  getApiErrorField,
  signin,
  type SigninPayload,
} from "../../lib/authApi";
import { ApiClientError } from "../../lib/apiClient";
import { useCompleteAuth, useKeepNext } from "../../lib/authFlow";
import { useAuthStore } from "../../store/authStore";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";

interface FormData {
  email: string;
  password: string;
}

interface Errors {
  email?: string;
  password?: string;
}

type LocationState = {
  message?: string;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof ApiError) return error.message;
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
};

const SignIn: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const completeAuth = useCompleteAuth();
  const keepNext = useKeepNext();
  const setPendingVerificationEmail = useAuthStore((state) => state.setPendingVerificationEmail);
  const locationState = location.state as LocationState | null;

  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const signinMutation = useMutation({
    mutationFn: (payload: SigninPayload) => signin(payload),
    onSuccess: (response) => completeAuth(response.data),
    onError: (error) => {
      // Correct password but email not verified yet: the backend has just
      // sent a new code, so go straight to the code screen.
      if (getApiErrorCode(error) === "account_not_verified") {
        const email = getApiErrorField<string>(error, "email") || formData.email.trim();
        setPendingVerificationEmail(email);
        navigate(keepNext(`/verification?email=${encodeURIComponent(email)}&purpose=signup`), {
          state: {
            message: t("auth.signIn.notVerified"),
            otpExpiresIn: getApiErrorField<number>(error, "otp_expires_in"),
          },
        });
      }
    },
  });

  const validateForm = (): boolean => {
    const newErrors: Errors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = t("validation.emailRequired");
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t("validation.emailInvalid");
    }

    if (!formData.password) {
      newErrors.password = t("validation.passwordRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    signinMutation.mutate({
      email: formData.email.trim(),
      password: formData.password,
      rememberMe,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof Errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const isLoading = signinMutation.isPending;

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-8 pt-24 sm:pt-28">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            {t("auth.signIn.title")}
          </h1>
          <p className="text-gray-600 mt-2 text-sm">
            {t("auth.signIn.subtitle")}
          </p>
        </div>

        {locationState?.message && (
          <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700 mb-5">
            {locationState.message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("common.emailAddress")}
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={t("auth.signIn.emailPlaceholder")}
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("common.password")}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={t("auth.signIn.passwordPlaceholder")}
                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-12 ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                aria-label={showPassword ? t("common.hidePassword") : t("common.showPassword")}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-blue-600 border-gray-300 rounded"
              />
              {t("auth.signIn.rememberMe")}
            </label>
            <Link
              to={keepNext("/forgot-password")}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              {t("auth.signIn.forgotPassword")}
            </Link>
          </div>

          {signinMutation.isError && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {getErrorMessage(signinMutation.error, t("auth.signIn.failed"))}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl transition-all duration-200 flex items-center justify-center text-base"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              t("auth.signIn.submit")
            )}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500">{t("common.or")}</span>
          </div>
        </div>

        <GoogleSignInButton accountType="PATIENT" text="signin_with" />

        <div className="text-center text-xs text-gray-600 mt-6 space-y-2">
          <p>
            {t("auth.signIn.noAccount")}{" "}
            <Link
              to={keepNext("/signup?account_type=PATIENT")}
              className="text-sky-600 font-semibold hover:underline"
            >
              {t("auth.signIn.signUpAsPatient")}
            </Link>
          </p>
          <p className="text-gray-400">
            {t("auth.signIn.areYouProvider")}{" "}
            <Link
              to="/list-your-clinic"
              className="text-emerald-600 font-semibold hover:underline"
            >
              {t("auth.signIn.listYourClinic")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignIn;

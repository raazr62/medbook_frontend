import React, { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Trans, useTranslation } from "react-i18next";
import {
  ApiError,
  getApiErrorField,
  isAuthResponse,
  verifySignupOtp,
  resendOtp,
} from "../../lib/authApi";
import { ApiClientError } from "../../lib/apiClient";
import { useCompleteAuth } from "../../lib/authFlow";
import { useAuthStore } from "../../store/authStore";
import { formatCountdown, useCountdown } from "../../lib/useCountdown";
import { CheckCircle2, Clock, Mail } from "lucide-react";
import { motion } from "framer-motion";

const OTP_LENGTH = 6;
// Match the backend: OTP_RESEND_COOLDOWN_SECONDS and OTP_EXPIRY_MINUTES (3).
// The code lifetime is normally taken from the API's otp_expires_in.
const RESEND_COOLDOWN_SECONDS = 60;
const OTP_LIFETIME_SECONDS = 180;
const EXPIRY_WARNING_SECONDS = 30;

type VerificationState = { message?: string; otpExpiresIn?: number } | null;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof ApiError) return error.message;
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
};

const OTPVerification: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const navState = location.state as VerificationState;
  const notice = navState?.message;
  const initialLifetime = navState?.otpExpiresIn || OTP_LIFETIME_SECONDS;
  const completeAuth = useCompleteAuth();
  const [searchParams] = useSearchParams();
  const queryEmail = searchParams.get("email");
  const purpose = (searchParams.get("purpose") || "signup") as "signup" | "password_reset";
  const accountType = (searchParams.get("account_type") || "PATIENT").toUpperCase();

  const isClinicOwner = accountType === "CLINIC_OWNER";

  const pendingVerificationEmail = useAuthStore(
    (state) => state.pendingVerificationEmail
  );
  const setPendingVerificationEmail = useAuthStore(
    (state) => state.setPendingVerificationEmail
  );

  const [otp, setOtp] = useState<string[]>(
    Array.from({ length: OTP_LENGTH }, () => "")
  );
  const [email, setEmail] = useState(
    queryEmail || pendingVerificationEmail || ""
  );
  const [emailError, setEmailError] = useState("");
  const [otpError, setOtpError] = useState("");
  const resendTimer = useCountdown(RESEND_COOLDOWN_SECONDS);
  const expiryTimer = useCountdown(initialLifetime);
  const [codeLifetime, setCodeLifetime] = useState(initialLifetime);
  const [isVerifiedSuccess, setIsVerifiedSuccess] = useState(false);
  const [resendSuccess, setResendSuccess] = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const isExpired = expiryTimer.secondsLeft <= 0;
  const isExpiringSoon = !isExpired && expiryTimer.secondsLeft <= EXPIRY_WARNING_SECONDS;
  const expiryPercent = Math.min(100, (expiryTimer.secondsLeft / codeLifetime) * 100);

  const verifyMutation = useMutation({
    mutationFn: (payload: { email: string; otp: string }) =>
      verifySignupOtp({ ...payload, purpose }),
    onSuccess: (response) => {
      if (purpose === "password_reset") {
        navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
        return;
      }
      // Verified signup returns tokens: sign the user straight in.
      if (isAuthResponse(response.data)) {
        completeAuth(response.data);
        return;
      }
      // Clinic owners awaiting approval get no tokens yet.
      setPendingVerificationEmail(null);
      setIsVerifiedSuccess(true);
    },
    onError: (err: unknown) => {
      setOtpError(getErrorMessage(err, t("auth.verification.failed")));
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => resendOtp({ email: email.trim(), purpose }),
    onSuccess: (response) => {
      const lifetime = response.data?.otp_expires_in || OTP_LIFETIME_SECONDS;
      resendTimer.restart(RESEND_COOLDOWN_SECONDS);
      expiryTimer.restart(lifetime);
      setCodeLifetime(lifetime);
      setOtp(Array.from({ length: OTP_LENGTH }, () => ""));
      setOtpError("");
      setResendSuccess(t("auth.verification.resendSent"));
      setTimeout(() => setResendSuccess(null), 4000);
    },
    onError: (err: unknown) => {
      // Rate limited: restart the countdown with the server's wait time.
      const retryAfter = getApiErrorField<number>(err, "retry_after");
      if (retryAfter) resendTimer.restart(retryAfter);
      setOtpError(getErrorMessage(err, t("auth.verification.failed")));
    },
  });

  const handleChange = (index: number, value: string) => {
    if (Number.isNaN(Number(value))) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setOtpError("");

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .slice(0, OTP_LENGTH)
      .replace(/\D/g, "");

    if (pastedData) {
      const newOtp = Array.from({ length: OTP_LENGTH }, () => "");
      pastedData.split("").forEach((char, index) => {
        if (index < OTP_LENGTH) newOtp[index] = char;
      });
      setOtp(newOtp);
      setOtpError("");

      const lastFilledIndex = Math.min(pastedData.length - 1, OTP_LENGTH - 1);
      inputRefs.current[lastFilledIndex]?.focus();
    }
  };

  const handleResend = () => {
    if (resendTimer.secondsLeft <= 0 && email.trim()) {
      resendMutation.mutate();
    }
  };

  const handleConfirm = () => {
    const trimmedEmail = email.trim();
    const code = otp.join("");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail) {
      setEmailError(t("validation.emailRequired"));
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setEmailError(t("validation.emailInvalid"));
      return;
    }

    if (code.length < OTP_LENGTH) {
      setOtpError(t("auth.verification.codeIncomplete", { count: OTP_LENGTH }));
      return;
    }

    if (isExpired) {
      setOtpError(t("auth.verification.codeExpired"));
      return;
    }

    setEmailError("");
    setOtpError("");
    verifyMutation.mutate({ email: trimmedEmail, otp: code });
  };

  const isLoading = verifyMutation.isPending || resendMutation.isPending;
  const isResendDisabled = resendTimer.secondsLeft > 0 || resendMutation.isPending;

  // ─── POST-VERIFICATION SUCCESS SCREEN (ROLE-AWARE) ───
  if (isVerifiedSuccess) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-b from-sky-50/50 via-white to-gray-100 flex items-center justify-center px-4 py-8 pt-24 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl w-full max-w-lg p-8 sm:p-10 text-center border border-gray-100 space-y-6"
        >
          <div className="w-18 h-18 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
            <CheckCircle2 size={38} className="stroke-[2.5]" />
          </div>

          {isClinicOwner ? (
            /* Clinic Owner Verification Screen */
            <>
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider">
                  <Clock size={13} /> {t("auth.verification.clinic.badge")}
                </span>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  {t("auth.verification.clinic.title")}
                </h1>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {t("auth.verification.clinic.text")}
                  <strong className="text-gray-900 block mt-2">
                    {t("auth.verification.clinic.checkMail")}
                  </strong>
                </p>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 text-left text-xs space-y-2 text-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{t("auth.verification.verifiedEmail")}</span>
                  <span className="font-semibold text-sky-600 flex items-center gap-1">
                    <Mail size={12} /> {email}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{t("auth.verification.clinic.turnaroundLabel")}</span>
                  <span className="font-bold text-amber-700">{t("auth.verification.clinic.turnaround")}</span>
                </div>
              </div>
            </>
          ) : (
            /* Patient Account Verification Screen */
            <>
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                  <CheckCircle2 size={13} /> {t("auth.verification.patient.badge")}
                </span>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  {t("auth.verification.patient.title")}
                </h1>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {t("auth.verification.patient.text")}
                </p>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 text-left text-xs space-y-2 text-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{t("auth.verification.verifiedEmail")}</span>
                  <span className="font-semibold text-sky-600 flex items-center gap-1">
                    <Mail size={12} /> {email}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{t("auth.verification.patient.accountTypeLabel")}</span>
                  <span className="font-bold text-emerald-700">{t("auth.verification.patient.accountType")}</span>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/signin"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-xs shadow-xs transition text-center"
            >
              {t("auth.verification.goToSignIn")}
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition text-center"
            >
              {t("auth.verification.returnHome")}
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }


  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gray-50 flex items-center justify-center px-4 py-8 pt-24 sm:pt-28">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            {t("auth.verification.title")}
          </h1>
          <p className="text-gray-600 mt-3 text-sm leading-relaxed">
            {t("auth.verification.subtitle")}
          </p>
        </div>

        {notice && !resendSuccess && (
          <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold text-center">
            {notice}
          </div>
        )}

        {resendSuccess && (
          <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold text-center">
            {resendSuccess}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t("common.emailAddress")}
          </label>
          <input
            type="email"
            placeholder={t("auth.verification.emailPlaceholder")}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
            }}
            className={`w-full px-4 py-3 rounded-2xl border text-sm text-gray-800 outline-none transition ${
              emailError
                ? "border-red-500 focus:ring-2 focus:ring-red-100"
                : "border-gray-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            }`}
          />
          {emailError && (
            <p className="text-red-500 text-xs mt-1">{emailError}</p>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
            {t("auth.verification.codeLabel")}
          </label>
          <div className="flex justify-center gap-2 sm:gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-2xl border bg-gray-50/50 text-gray-900 outline-none transition ${
                  otpError
                    ? "border-red-500 focus:ring-2 focus:ring-red-100"
                    : digit
                    ? "border-sky-400 bg-sky-50/30 ring-2 ring-sky-100"
                    : "border-gray-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                }`}
              />
            ))}
          </div>
          {otpError && (
            <p className="text-red-500 text-xs text-center mt-2">{otpError}</p>
          )}

          {/* Code expiry indicator */}
          <div className="mt-4" role="timer" aria-live="polite">
            <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
                  isExpiringSoon ? "bg-amber-400" : "bg-sky-400"
                }`}
                style={{ width: `${expiryPercent}%` }}
              />
            </div>
            <p
              className={`mt-2 flex items-center justify-center gap-1.5 text-xs font-medium ${
                isExpired ? "text-red-500" : isExpiringSoon ? "text-amber-600" : "text-gray-500"
              }`}
            >
              <Clock size={13} />
              {isExpired ? (
                t("auth.verification.expired")
              ) : (
                <Trans
                  i18nKey="auth.verification.expiresIn"
                  values={{ time: formatCountdown(expiryTimer.secondsLeft) }}
                  components={{ time: <span className="tabular-nums font-semibold" /> }}
                />
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={isLoading || isExpired}
          className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-2xl shadow-sm transition disabled:opacity-50 cursor-pointer text-sm"
        >
          {isLoading ? t("auth.verification.verifying") : t("auth.verification.submit")}
        </button>

        <div className="mt-6 text-center text-sm text-gray-500">
          {t("auth.verification.noCode")}{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={isResendDisabled}
            className={`font-semibold ${
              isResendDisabled
                ? "text-gray-400 cursor-not-allowed"
                : "text-sky-600 hover:underline cursor-pointer"
            }`}
          >
            {t("auth.verification.resend")} {resendTimer.secondsLeft > 0 && `(${formatCountdown(resendTimer.secondsLeft)})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;

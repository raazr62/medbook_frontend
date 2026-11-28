import React, { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import {
  getApiErrorField,
  resendOtp,
  verifySignupOtp,
  type VerifyOtpResponse,
} from "../../lib/authApi";
import { errorMessage } from "../../lib/errorMessage";
import { formatCountdown, useCountdown } from "../../lib/useCountdown";

const OTP_LENGTH = 6;
// Match the backend: OTP_RESEND_COOLDOWN_SECONDS and OTP_EXPIRY_MINUTES (3).
// The code lifetime is normally taken from the API's otp_expires_in.
const RESEND_COOLDOWN_SECONDS = 60;
const OTP_LIFETIME_SECONDS = 180;
const EXPIRY_WARNING_SECONDS = 30;

const emptyCode = () => Array.from({ length: OTP_LENGTH }, () => "");

type Props = {
  email: string;
  purpose: "signup" | "password_reset";
  /** Seconds the code is valid, from the API. */
  lifetime?: number;
  /** Return false to stop (e.g. the email field is invalid). */
  beforeSubmit?: () => boolean;
  onVerified: (data: VerifyOtpResponse) => void;
};

/** Code boxes, expiry countdown, verify and resend: used wherever a code is entered. */
const OtpEntry: React.FC<Props> = ({ email, purpose, lifetime, beforeSubmit, onVerified }) => {
  const { t } = useTranslation();
  const [digits, setDigits] = useState(emptyCode);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [codeLifetime, setCodeLifetime] = useState(lifetime || OTP_LIFETIME_SECONDS);
  const expiry = useCountdown(codeLifetime);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const isExpired = expiry.secondsLeft <= 0;
  const isExpiringSoon = !isExpired && expiry.secondsLeft <= EXPIRY_WARNING_SECONDS;

  const verify = useMutation({
    mutationFn: (otp: string) => verifySignupOtp({ email: email.trim(), otp, purpose }),
    onSuccess: (response) => onVerified(response.data),
    onError: (err) => setError(errorMessage(err, t("auth.verification.failed"))),
  });

  const resend = useMutation({
    mutationFn: () => resendOtp({ email: email.trim(), purpose }),
    onSuccess: (response) => {
      const seconds = response.data?.otp_expires_in || OTP_LIFETIME_SECONDS;
      setCodeLifetime(seconds);
      expiry.restart(seconds);
      cooldown.restart(RESEND_COOLDOWN_SECONDS);
      setDigits(emptyCode());
      setError("");
      setNotice(t("auth.verification.resendSent"));
      inputs.current[0]?.focus();
    },
    onError: (err) => {
      // Rate limited: restart the countdown with the server's wait time.
      const retryAfter = getApiErrorField<number>(err, "retry_after");
      if (retryAfter) cooldown.restart(retryAfter);
      setError(errorMessage(err, t("auth.verification.failed")));
    },
  });

  const submit = () => {
    if (beforeSubmit && !beforeSubmit()) return;
    const code = digits.join("");
    if (code.length < OTP_LENGTH) {
      setError(t("auth.verification.codeIncomplete", { count: OTP_LENGTH }));
    } else if (isExpired) {
      setError(t("auth.verification.codeExpired"));
    } else {
      setError("");
      verify.mutate(code);
    }
  };

  /** Fill boxes from a position: one typed digit, a paste, or SMS autofill. */
  const fill = (start: number, text: string) => {
    const typed = text.replace(/\D/g, "").slice(0, OTP_LENGTH - start).split("");
    setError("");
    setNotice("");
    setDigits((current) => current.map((digit, i) => (i === start && !typed.length ? "" : typed[i - start] ?? digit)));
    if (typed.length) inputs.current[Math.min(start + typed.length, OTP_LENGTH - 1)]?.focus();
  };

  const onKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) inputs.current[index - 1]?.focus();
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  const busy = verify.isPending || resend.isPending;
  const canResend = cooldown.secondsLeft <= 0 && !busy && Boolean(email.trim());

  return (
    <div>
      {notice && (
        <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-xs font-semibold text-emerald-700">
          {notice}
        </p>
      )}

      <p className="mb-3 text-center text-sm font-medium text-gray-700">{t("auth.verification.codeLabel")}</p>
      {/* Codes are read left to right in every language. */}
      <div dir="ltr" className="flex justify-center gap-2 sm:gap-3">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`${t("auth.verification.codeLabel")} ${index + 1}/${OTP_LENGTH}`}
            value={digit}
            onChange={(e) => fill(index, digit ? e.target.value.replace(digit, "") || e.target.value.slice(-1) : e.target.value)}
            onKeyDown={(e) => onKeyDown(index, e)}
            onFocus={(e) => e.target.select()}
            onPaste={(e) => {
              e.preventDefault();
              fill(index, e.clipboardData.getData("text"));
            }}
            className={`h-13 w-11 rounded-2xl border bg-gray-50/50 text-center text-xl font-bold text-gray-900 outline-none transition sm:h-14 sm:w-12 ${
              error
                ? "border-red-500 focus:ring-2 focus:ring-red-100"
                : digit
                ? "border-sky-400 bg-sky-50/30 ring-2 ring-sky-100"
                : "border-gray-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            }`}
          />
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-center text-xs text-red-500">{error}</p>}

      <div className="mt-4" role="timer">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${isExpiringSoon ? "bg-amber-400" : "bg-sky-400"}`}
            style={{ width: `${Math.min(100, (expiry.secondsLeft / codeLifetime) * 100)}%` }}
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
            <span>
              <Trans
                i18nKey="auth.verification.expiresIn"
                values={{ time: formatCountdown(expiry.secondsLeft) }}
                components={{ time: <span className="font-semibold tabular-nums" /> }}
              />
            </span>
          )}
        </p>
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={busy || isExpired}
        className="mt-6 w-full cursor-pointer rounded-2xl bg-sky-500 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-50"
      >
        {verify.isPending ? t("auth.verification.verifying") : t("auth.verification.submit")}
      </button>

      <p className="mt-5 text-center text-sm text-gray-500">
        {t("auth.verification.noCode")}{" "}
        <button
          type="button"
          onClick={() => resend.mutate()}
          disabled={!canResend}
          className={`font-semibold ${canResend ? "cursor-pointer text-sky-600 hover:underline" : "cursor-not-allowed text-gray-400"}`}
        >
          {t("auth.verification.resend")} {cooldown.secondsLeft > 0 && `(${formatCountdown(cooldown.secondsLeft)})`}
        </button>
      </p>
    </div>
  );
};

export default OtpEntry;

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import GoogleSignInButton from "../../../../components/auth/GoogleSignInButton";
import OtpEntry from "../../../../components/auth/OtpEntry";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import PasswordInput from "../../../../components/form/PasswordInput";
import LegalConsentCheckbox from "../../../../components/legal/LegalConsentCheckbox";
import LegalLinks from "../../../../components/legal/LegalLinks";
import { getApiErrorField, isAuthResponse, signup, type VerifyOtpResponse } from "../../../../lib/authApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { useAuthStore } from "../../../../store/authStore";

const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "fullName" | "email" | "password" | "confirmPassword" | "accepted";
type Errors = Partial<Record<Field, string>>;

const SERVER_FIELDS: Record<string, Field> = {
  full_name: "fullName",
  email: "email",
  password: "password",
  confirm_password: "confirmPassword",
};

/** Step 1: create the clinic owner's account (email + code, or Google). */
const OwnerStep = () => {
  const { t } = useTranslation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const setPendingFullName = useAuthStore((state) => state.setPendingFullName);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const create = useMutation({
    mutationFn: () =>
      signup({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        termAndCondition: accepted,
        privacyPolicy: accepted,
        accountType: "CLINIC_OWNER",
      }),
    onSuccess: () => setPendingFullName(form.fullName.trim()),
    onError: (error) => {
      const field = SERVER_FIELDS[getApiErrorField<string>(error, "field") ?? ""];
      if (field) setErrors({ [field]: errorMessage(error, t("auth.signUp.failed")) });
    },
  });

  const validate = () => {
    const found: Errors = {};
    if (form.fullName.trim().length < 3) found.fullName = t("validation.fullNameMin", { count: 3 });
    if (!form.email.trim()) found.email = t("validation.emailRequired");
    else if (!EMAIL_PATTERN.test(form.email.trim())) found.email = t("validation.emailInvalid");
    if (form.password.length < MIN_PASSWORD_LENGTH)
      found.password = t("validation.passwordMin", { count: MIN_PASSWORD_LENGTH });
    if (form.confirmPassword !== form.password) found.confirmPassword = t("validation.passwordsDontMatch");
    if (!accepted) found.accepted = t("validation.acceptLegal");
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  // Verified: signing in moves the wizard to the clinic details.
  const onVerified = (data: VerifyOtpResponse) => {
    if (isAuthResponse(data)) setAuth({ accessToken: data.access, refreshToken: data.refresh, user: data.user });
  };

  if (create.isSuccess) {
    return (
      <div>
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
            <Mail size={22} />
          </span>
          <h2 className="text-lg font-semibold text-gray-900">{t("clinic.register.verifyTitle")}</h2>
          <p className="mt-1 text-sm text-gray-500">
            <Trans
              i18nKey="clinic.register.verifyText"
              values={{ email: form.email.trim() }}
              components={{ email: <strong className="break-all text-gray-800" /> }}
            />
          </p>
        </div>
        <OtpEntry
          email={form.email}
          purpose="signup"
          lifetime={create.data.data.otp_expires_in}
          onVerified={onVerified}
        />
        <button
          type="button"
          onClick={() => create.reset()}
          className="mt-4 w-full cursor-pointer text-center text-xs font-semibold text-gray-500 hover:text-gray-800"
        >
          {t("clinic.register.changeEmail")}
        </button>
      </div>
    );
  }

  const bannerError =
    create.isError && !SERVER_FIELDS[getApiErrorField<string>(create.error, "field") ?? ""]
      ? errorMessage(create.error, t("auth.signUp.failed"))
      : "";

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (validate()) create.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t("common.fullName")} error={errors.fullName}>
          {(id) => (
            <input id={id} autoComplete="name" value={form.fullName} onChange={set("fullName")}
              placeholder={t("auth.signUp.fullNamePlaceholder")} className={inputClassName(!!errors.fullName)} />
          )}
        </FormField>
        <FormField label={t("clinic.register.workEmail")} error={errors.email}>
          {(id) => (
            <input id={id} type="email" autoComplete="email" value={form.email} onChange={set("email")}
              placeholder={t("auth.signUp.emailPlaceholder")} className={inputClassName(!!errors.email)} />
          )}
        </FormField>
        <FormField label={t("common.password")} error={errors.password}>
          {(id) => (
            <PasswordInput id={id} autoComplete="new-password" value={form.password} onChange={set("password")}
              placeholder={t("auth.signUp.passwordPlaceholder")} hasError={!!errors.password} />
          )}
        </FormField>
        <FormField label={t("auth.signUp.confirmPassword")} error={errors.confirmPassword}>
          {(id) => (
            <PasswordInput id={id} autoComplete="new-password" value={form.confirmPassword} onChange={set("confirmPassword")}
              placeholder={t("auth.signUp.confirmPasswordPlaceholder")} hasError={!!errors.confirmPassword} />
          )}
        </FormField>
      </div>

      <LegalConsentCheckbox
        audience="clinic"
        checked={accepted}
        onChange={(checked) => {
          setAccepted(checked);
          setErrors((current) => ({ ...current, accepted: undefined }));
        }}
        error={errors.accepted}
      />

      {bannerError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{bannerError}</p>}

      <button
        type="submit"
        disabled={create.isPending}
        className="w-full cursor-pointer rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60"
      >
        {create.isPending ? t("clinic.register.sendingCode") : t("clinic.register.continue")}
      </button>

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
        <p className="relative mx-auto w-fit bg-white px-3 text-xs text-gray-500">{t("common.or")}</p>
      </div>
      <GoogleSignInButton accountType="CLINIC_OWNER" text="signup_with" />
      <p className="text-center text-[11px] leading-snug text-gray-500">
        <Trans i18nKey="auth.signUp.googleConsent" components={{ legal: <LegalLinks audience="clinic" /> }} />
      </p>

      <p className="border-t border-gray-100 pt-4 text-center text-xs text-gray-500">
        {t("clinic.register.haveAccount")}{" "}
        <Link to="/signin?next=/list-your-clinic" className="font-semibold text-sky-600 hover:underline">
          {t("auth.signUp.signIn")}
        </Link>
      </p>
    </form>
  );
};

export default OwnerStep;

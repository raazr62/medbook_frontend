import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Building2, Check, ShieldCheck, Sparkles, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useMyClinic } from "../../../lib/clinicPortalApi";
import { useAuthStore } from "../../../store/authStore";
import ApplicationSteps from "./register/ApplicationSteps";
import OwnerStep from "./register/OwnerStep";

const BENEFITS = ["bookings", "badge", "schedule", "records"] as const;
const STEPS = ["owner", "clinic", "licence"] as const;

export default function ListYourClinic() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const isOwner = isAuthenticated && user?.role === "CLINIC_OWNER";
  const { data: clinic, isLoading } = useMyClinic();
  const [applicationStep, setApplicationStep] = useState<2 | 3>(2);

  // Already registered: everything else happens in the portal.
  if (isOwner && clinic) return <Navigate to="/clinic-dashboard" replace />;

  const step = isOwner ? applicationStep : 1;

  return (
    <section className="flex w-full items-start justify-center bg-gradient-to-b from-sky-50/40 via-white to-gray-50 px-4 py-10 sm:py-14">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="order-2 space-y-6 lg:order-1 lg:col-span-5">
          <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100/80 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-800 uppercase">
            <ShieldCheck size={14} /> {t("clinic.register.badge")}
          </p>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-gray-900 sm:text-4xl">
            {t("clinic.register.title")}
          </h1>
          <p className="text-sm leading-relaxed text-gray-600">{t("clinic.register.subtitle")}</p>
          <ul className="space-y-3">
            {BENEFITS.map((key) => (
              <li key={key} className="flex items-center gap-3 text-sm font-medium text-gray-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check size={13} strokeWidth={3} />
                </span>
                {t(`clinic.register.benefits.${key}`)}
              </li>
            ))}
          </ul>
          <div className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50 p-4 text-xs text-sky-900">
            <Sparkles size={18} className="mt-0.5 shrink-0 text-sky-600" />
            <div>
              <p className="font-bold">{t("clinic.register.reviewTitle")}</p>
              <p className="mt-0.5 text-sky-700">{t("clinic.register.reviewText")}</p>
            </div>
          </div>
        </div>

        <div className="order-1 rounded-3xl border border-gray-100 bg-white p-5 shadow-xl sm:p-8 lg:order-2 lg:col-span-7">
          {isAuthenticated && !isOwner ? (
            <div className="py-6 text-center">
              <h2 className="text-lg font-semibold text-gray-900">{t("clinic.register.patientTitle")}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
                {t("clinic.register.patientText", { email: user?.email ?? "" })}
              </p>
              <button
                type="button"
                onClick={clearAuth}
                className="mt-5 cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
              >
                {t("clinic.register.useAnotherAccount")}
              </button>
            </div>
          ) : (
            <>
              {step === 1 && (
                <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-gray-100 p-1">
                  <Link
                    to="/signup?account_type=PATIENT"
                    className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-white/60 hover:text-blue-600"
                  >
                    <User size={17} /> {t("auth.signUp.patient")}
                  </Link>
                  <span
                    aria-current="page"
                    className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm"
                  >
                    <Building2 size={17} /> {t("auth.signUp.clinicOwner")}
                  </span>
                </div>
              )}

              <ol className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold">
                {STEPS.map((key, index) => (
                  <li key={key} aria-current={step === index + 1 ? "step" : undefined} className={step > index ? "text-sky-600" : "text-gray-400"}>
                    {index + 1}. {t(`clinic.register.steps.${key}`)}
                  </li>
                ))}
              </ol>
              <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-sky-500 transition-all duration-300" style={{ width: `${(step / 3) * 100}%` }} />
              </div>

              {!isOwner ? (
                <OwnerStep />
              ) : isLoading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-gray-50" aria-busy="true" />
              ) : (
                <ApplicationSteps step={applicationStep} onStep={setApplicationStep} />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

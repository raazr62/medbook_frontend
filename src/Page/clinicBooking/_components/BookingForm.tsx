import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { bookedDays } from "../../../components/booking/bookingModel";
import Steps from "../../../components/common/Steps";
import { Alert, Button } from "../../../components/common/ui";
import type { UserProfile } from "../../../lib/authApi";
import { bookingDetailsPath, useBookings, useRequestBooking } from "../../../lib/bookingApi";
import type { ClinicDetailsItem } from "../../../lib/clinicApi";
import { bookableTreatments } from "../../../lib/clinicDisplay";
import { useOpenShifts } from "../../../lib/clinicSlots";
import { errorMessage } from "../../../lib/errorMessage";
import { useAuthStore } from "../../../store/authStore";
import {
  checkBooking,
  dropUnsent,
  emptyBooking,
  errorsOn,
  findUnsent,
  keepUnsent,
  refusedInfections,
  stepOf,
  STEPS,
  toRequest,
  type BookingErrors,
  type BookingValues,
  type Step,
} from "./bookingModel";
import BookingSummary from "./BookingSummary";
import DatesStep from "./DatesStep";
import PatientStep from "./PatientStep";
import ReviewStep from "./ReviewStep";

type Props = {
  clinic: ClinicDetailsItem;
  /** Searched for; used only while it is free. */
  date: string | null;
  profile: UserProfile;
};

/** Days and treatment, then the patient, then review and consent. Sends a request to the clinic. */
export default function BookingForm({ clinic, date: searchedDate, profile }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const formRef = useRef<HTMLFormElement>(null);
  const bookings = useBookings();
  const openShifts = useOpenShifts(clinic.id);
  // One treatment per day: the patient's own bookings close a day too.
  const taken = bookedDays(bookings.data?.data.filter((booking) => booking.user === user?.id));
  const slots = { ...openShifts, shiftsOn: (day: string) => (taken.has(day) ? [] : openShifts.shiftsOn(day)) };
  const { rules, times } = openShifts;
  const maxReports = rules?.max_reports ?? Infinity;
  const treatments = bookableTreatments(clinic.treatments);

  const [step, setStep] = useState<Step>(1);
  const [values, setValues] = useState<BookingValues>(() => {
    const [shift] = searchedDate ? slots.shiftsOn(searchedDate) : [];
    const searched = searchedDate && shift ? { date: searchedDate, shift } : null;
    return (
      findUnsent(clinic.id, user?.id) ??
      emptyBooking({ ...user, ...profile }, treatments.length === 1 ? treatments[0].code : "", searched)
    );
  });
  const [errors, setErrors] = useState<BookingErrors>({});
  const refused = refusedInfections(values.infections, clinic);
  const request = useRequestBooking();

  const set = <K extends keyof BookingValues>(field: K, value: BookingValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    request.reset();
  };

  const message = (field: keyof BookingValues) => {
    const code = errors[field];
    if (!code) return undefined;
    if (code === "required") return t("validation.required");
    if (code === "email") return t("validation.emailInvalid");
    if (code === "phone") return t("validation.phoneInvalid");
    if (code === "consent") return t("validation.acceptCompliance");
    if (code === "tooMany") return t("booking.errors.tooMany", { max: rules?.max_sessions });
    if (code === "reports") return t("booking.errors.reports", { max: maxReports });
    return code === "infections" ? undefined : t(`booking.errors.${code}`);
  };

  // A new step starts at its top.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) isFirstRender.current = false;
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const check = () =>
    checkBooking(values, {
      isOpen: ({ date, shift }) => slots.shiftsOn(date).includes(shift),
      refused,
      maxSessions: rules?.max_sessions ?? Infinity,
      maxReports,
    });

  const showErrors = (found: BookingErrors) => {
    setErrors(found);
    requestAnimationFrame(() =>
      formRef.current?.querySelector('[role="alert"], .text-red-500')?.scrollIntoView({ block: "center", behavior: "smooth" })
    );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (request.isPending) return; // never book twice
    const all = check();
    if (step < STEPS.length) {
      const here = errorsOn(step, all);
      if (Object.keys(here).length) return showErrors(here);
      setErrors({});
      return setStep((step + 1) as Step);
    }
    const first = stepOf(all);
    if (first) {
      setStep(first);
      return showErrors(errorsOn(first, all));
    }
    keepUnsent(clinic.id, user?.id, values);
    request.mutate(toRequest(clinic.id, values), {
      onSuccess: (booking) => {
        dropUnsent();
        navigate(bookingDetailsPath(booking.id), { replace: true, state: { isNew: true } });
      },
    });
  };

  const stepProps = { values, set, message };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10"
    >
      <fieldset disabled={request.isPending} className="min-w-0">
        <h1 className="text-2xl font-bold text-gray-900">{t("booking.title")}</h1>
        <p className="mt-1 mb-6 text-sm text-gray-500">{t("booking.subtitle")}</p>
        <Steps labels={STEPS.map((name) => t(`booking.steps.${name}`))} current={step} />

        {step === 1 && <DatesStep {...stepProps} slots={slots} treatments={treatments} startAt={searchedDate} />}
        {step === 2 && <PatientStep {...stepProps} refused={refused} maxReports={maxReports} />}
        {step === 3 && <ReviewStep {...stepProps} clinic={clinic} rules={rules} times={times} onStep={setStep} />}

        {request.isError && <div className="mt-6"><Alert tone="error">{errorMessage(request.error, t("booking.failed"))}</Alert></div>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          {step > 1 ? (
            <Button tone="soft" onClick={() => setStep((step - 1) as Step)}>
              <ArrowLeft size={15} className="rtl:rotate-180" /> {t("clinic.register.back")}
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={step > 1 && refused.length > 0}>
            {step < STEPS.length ? (
              <>{t("clinic.register.continue")} <ArrowRight size={15} className="rtl:rotate-180" /></>
            ) : (
              <><Send size={15} /> {request.isPending ? t("booking.confirming") : t("booking.confirm")}</>
            )}
          </Button>
        </div>
      </fieldset>

      <BookingSummary
        clinic={clinic}
        sessions={values.dates}
        price={treatments.find(({ code }) => code === values.treatment)?.price ?? null}
      />
    </form>
  );
}

import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import ClinicCalendar from "../../../components/calendar/ClinicCalendar";
import ChoicePills from "../../../components/form/ChoicePills";
import FilePicker from "../../../components/form/FilePicker";
import FormField from "../../../components/form/FormField";
import { inputClassName } from "../../../components/form/inputClassName";
import { createAppointment, type ClinicDetailsItem } from "../../../lib/clinicApi";
import { bookableTreatments } from "../../../lib/clinicDisplay";
import { DOCUMENT_RULES, type Shift } from "../../../lib/clinicPortalApi";
import { dateKey, fromDateKey, useOpenShifts } from "../../../lib/clinicSlots";
import { allCountries } from "../../../lib/countries";
import { errorMessage } from "../../../lib/errorMessage";
import { formatMoney } from "../../../lib/money";
import { useAuthStore } from "../../../store/authStore";
import {
  checkBooking,
  dropUnsent,
  emptyBooking,
  findUnsent,
  keepUnsent,
  LANGUAGES,
  refusedInfections,
  toPayload,
  type BookingErrors,
  type BookingValues,
} from "./bookingModel";
import BookingSummary from "./BookingSummary";

const Section = ({ title, text, children }: { title: string; text?: string; children: ReactNode }) => (
  <section className="border-t border-gray-100 py-8">
    <h2 className="text-base font-bold text-gray-800">{title}</h2>
    {text && <p className="mt-1 max-w-xl text-sm leading-relaxed text-gray-500">{text}</p>}
    <div className="mt-5 space-y-4">{children}</div>
  </section>
);

const Problem = ({ children }: { children?: ReactNode }) =>
  children ? <p role="alert" className="text-xs text-red-500">{children}</p> : null;

type Props = { clinic: ClinicDetailsItem; /** Searched for; used only while it is free. */ date: string | null };

export default function BookingForm({ clinic, date: searchedDate }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const formRef = useRef<HTMLFormElement>(null);
  const slots = useOpenShifts(clinic.id);
  const treatments = bookableTreatments(clinic.treatments);
  const countries = useMemo(() => allCountries(locale), [locale]);

  const [values, setValues] = useState<BookingValues>(
    () => {
      const [shift] = searchedDate ? slots.shiftsOn(searchedDate) : [];
      const searched = searchedDate && shift ? { date: searchedDate, shift } : null;
      return (
        findUnsent(clinic.id, user?.id) ?? emptyBooking(user, treatments.length === 1 ? treatments[0].code : "", searched)
      );
    }
  );
  const refused = refusedInfections(values.infections, clinic);
  const [errors, setErrors] = useState<BookingErrors>({});
  const create = useMutation({
    mutationFn: () => createAppointment(toPayload(clinic.id, values), accessToken),
    onSuccess: dropUnsent,
    // A place may have been taken meanwhile: show the calendar as it is now.
    onError: () => slots.refetch(),
  });
  const booking = create.data?.data;

  const set = <K extends keyof BookingValues>(field: K, value: BookingValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    create.reset();
  };

  const pickDay = (date: string) => {
    if (values.dates.some((chosen) => chosen.date === date))
      return set("dates", values.dates.filter((chosen) => chosen.date !== date));
    const [shift] = slots.shiftsOn(date);
    if (shift) set("dates", [...values.dates, { date, shift }].sort((a, b) => a.date.localeCompare(b.date)));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (booking || create.isPending) return; // never book twice
    const found = checkBooking(values, ({ date, shift }) => slots.shiftsOn(date).includes(shift), refused);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector('[role="alert"], .text-red-500')?.scrollIntoView({ block: "center", behavior: "smooth" })
      );
      return;
    }
    keepUnsent(clinic.id, user?.id, values);
    create.mutate();
  };

  const message = (field: keyof BookingValues) => {
    const code = errors[field];
    if (!code) return undefined;
    if (code === "required") return t("validation.required");
    if (code === "email") return t("validation.emailInvalid");
    if (code === "phone") return t("validation.phoneInvalid");
    return code === "infections" ? undefined : t(`booking.errors.${code}`);
  };

  const text = (
    field: "fullName" | "email" | "phone" | "birthDate" | "homeClinic" | "consultant",
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <FormField label={label} error={message(field)}>
      {(id) => (
        <input id={id} value={values[field]} onChange={(e) => set(field, e.target.value)}
          className={inputClassName(!!errors[field])} {...props} />
      )}
    </FormField>
  );

  const longDate = new Intl.DateTimeFormat(locale, { dateStyle: "full" });

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10"
    >
      {/* After booking the answers stay readable, but nothing can change. */}
      <fieldset disabled={Boolean(booking) || create.isPending} className="min-w-0">
        <h1 className="text-2xl font-bold text-gray-900">{t("booking.title")}</h1>
        <p className="mt-1 mb-8 text-sm text-gray-400">{t("booking.subtitle")}</p>

        <Section title={t("booking.dates")} text={t("booking.datesText")}>
          <ClinicCalendar slots={slots} selected={new Set(values.dates.map(({ date }) => date))} onPick={pickDay} startAt={searchedDate} />
          <Problem>{message("dates")}</Problem>
          {values.dates.map(({ date, shift }) => {
            const open = slots.shiftsOn(date);
            const label = longDate.format(fromDateKey(date));
            return (
              <div key={date} className="max-w-md">
                <FormField label={label} error={open.includes(shift) ? undefined : t("booking.errors.shift")}>
                  {(id) => (
                    <div className="flex items-center gap-2">
                      <select
                        id={id}
                        value={open.includes(shift) ? shift : ""}
                        onChange={(e) =>
                          set("dates", values.dates.map((chosen) =>
                            chosen.date === date ? { date, shift: e.target.value as Shift } : chosen
                          ))
                        }
                        className={inputClassName(!open.includes(shift), "cursor-pointer bg-white")}
                      >
                        {!open.includes(shift) && <option value="" disabled>{t("booking.chooseShift")}</option>}
                        {open.map((option) => (
                          <option key={option} value={option}>{t(`account.bookings.shifts.${option}`)}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label={t("booking.removeDate", { date: label })}
                        onClick={() => pickDay(date)}
                        className="cursor-pointer rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </FormField>
              </div>
            );
          })}
        </Section>

        <Section title={t("booking.treatment")}>
          <div role="radiogroup" aria-label={t("booking.treatment")} className="flex flex-wrap gap-2">
            {treatments.map(({ code, price }) => (
              <button
                key={code}
                type="button"
                role="radio"
                aria-checked={values.treatment === code}
                onClick={() => set("treatment", code)}
                className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold transition ${
                  values.treatment === code
                    ? "border-sky-500 bg-sky-500 text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:border-sky-300"
                }`}
              >
                {t(`account.bookings.treatments.${code}`)} · {formatMoney(price, locale)}
              </button>
            ))}
          </div>
          <Problem>{message("treatment")}</Problem>
        </Section>

        <Section title={t("booking.patient")} text={t("booking.patientText")}>
          {text("fullName", t("common.fullName"), { autoComplete: "name", maxLength: 200 })}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("email", t("common.emailAddress"), { type: "email", autoComplete: "email", maxLength: 200, dir: "ltr" })}
            {text("phone", t("booking.phone"), { type: "tel", autoComplete: "tel", maxLength: 20, dir: "ltr", placeholder: "+" })}
            {text("birthDate", t("booking.birthDate"), { type: "date", autoComplete: "bday", min: "1900-01-01", max: dateKey(new Date()) })}
            <FormField label={t("booking.language")}>
              {(id) => (
                <select id={id} value={values.language} onChange={(e) => set("language", e.target.value)} className={inputClassName(false, "cursor-pointer bg-white")}>
                  {LANGUAGES.map((language) => (
                    <option key={language} value={language}>{t(`booking.languages.${language}` as never)}</option>
                  ))}
                </select>
              )}
            </FormField>
          </div>
          <ChoicePills
            label={t("booking.infections")}
            options={(["hiv", "hbv", "hcv"] as const).map((value) => ({ value, label: t(`booking.status.${value}`) }))}
            selected={values.infections}
            onChange={(value) => set("infections", value)}
          />
          {refused.length > 0 && (
            <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div className="min-w-0 space-y-2">
                <p>{t("booking.errors.infections", { list: new Intl.ListFormat(locale, { type: "disjunction" }).format(refused) })}</p>
                <Link to="/see-all-clinic" className="inline-block font-semibold underline">
                  {t("clinic.public.browse")}
                </Link>
              </div>
            </div>
          )}
          <ChoicePills
            label={t("booking.insurance")}
            options={(["ehic", "ghic"] as const).map((value) => ({ value, label: t(`booking.cards.${value}`) }))}
            selected={values.insurance}
            onChange={(value) => set("insurance", value)}
          />
          <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={values.carePartner}
              onChange={(e) => set("carePartner", e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 accent-sky-500"
            />
            {t("booking.carePartner")}
          </label>
        </Section>

        <Section title={t("booking.homeClinic")} text={t("booking.homeClinicText")}>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("homeClinic", t("booking.homeClinicName"), { maxLength: 200 })}
            {text("consultant", t("booking.consultant"), { maxLength: 200 })}
            <FormField label={t("booking.homeCountry")}>
              {(id) => (
                <select
                  id={id}
                  value={values.homeCountry}
                  onChange={(e) => set("homeCountry", e.target.value)}
                  className={inputClassName(false, "cursor-pointer bg-white")}
                >
                  <option value="">{t("clinic.form.selectCountry")}</option>
                  {countries.map(({ code, label }) => (
                    <option key={code} value={code}>{label}</option>
                  ))}
                </select>
              )}
            </FormField>
          </div>
        </Section>

        <Section title={t("booking.report")} text={t("booking.reportText")}>
          <FilePicker
            label={values.report?.name ?? t("booking.chooseReport")}
            hint={t("upload.documentHint")}
            rules={DOCUMENT_RULES}
            onPick={([file]) => set("report", file)}
          />
          {values.report && (
            <button type="button" onClick={() => set("report", null)} className="cursor-pointer text-xs font-semibold text-red-600 hover:underline">
              {t("booking.removeReport")}
            </button>
          )}
        </Section>
      </fieldset>

      <BookingSummary
        clinic={clinic}
        count={values.dates.length}
        price={treatments.find(({ code }) => code === values.treatment)?.price ?? null}
        isSubmitting={create.isPending}
        isRefused={refused.length > 0}
        error={create.isError ? errorMessage(create.error, t("booking.failed")) : ""}
        booking={booking}
      />
    </form>
  );
}

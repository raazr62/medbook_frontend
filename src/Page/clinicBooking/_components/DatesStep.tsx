import { X } from "lucide-react";
import ClinicCalendar from "../../../components/calendar/ClinicCalendar";
import { useBookingText } from "../../../components/booking/useBookingText";
import FormField from "../../../components/form/FormField";
import { inputClassName } from "../../../components/form/inputClassName";
import type { BookableTreatment } from "../../../lib/clinicDisplay";
import type { Shift } from "../../../lib/clinicPortalApi";
import type { useOpenShifts } from "../../../lib/clinicSlots";
import { Problem, Section, type StepProps } from "./formParts";

type Props = StepProps & {
  slots: ReturnType<typeof useOpenShifts>;
  treatments: BookableTreatment[];
  startAt: string | null;
};

/** Step 1: the days, a shift for each, and the kind of treatment. */
export default function DatesStep({ values, set, message, slots, treatments, startAt }: Props) {
  const { t, formatDate, shift: shiftText, treatment, money } = useBookingText();

  const pickDay = (date: string) => {
    if (values.dates.some((chosen) => chosen.date === date))
      return set("dates", values.dates.filter((chosen) => chosen.date !== date));
    const [shift] = slots.shiftsOn(date);
    if (shift) set("dates", [...values.dates, { date, shift }].sort((a, b) => a.date.localeCompare(b.date)));
  };
  const withTime = (shift: Shift) =>
    shiftText({ shift, start_time: slots.times[shift]?.start, end_time: slots.times[shift]?.end });

  return (
    <>
      <Section
        title={t("booking.dates")}
        text={t("booking.datesText", { hours: slots.rules?.notice_hours ?? "", max: slots.rules?.max_sessions ?? "" })}
      >
        <ClinicCalendar slots={slots} selected={new Set(values.dates.map(({ date }) => date))} onPick={pickDay} startAt={startAt} />
        <Problem>{message("dates")}</Problem>
        <div className="grid gap-4 sm:grid-cols-2">
          {values.dates.map(({ date, shift }) => {
            const open = slots.shiftsOn(date);
            const label = formatDate(date, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
            return (
              <FormField key={date} label={label} error={open.includes(shift) ? undefined : t("booking.errors.shift")}>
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
                        <option key={option} value={option}>{withTime(option)}</option>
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
            );
          })}
        </div>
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
              {treatment(code)} · {money(price)}
            </button>
          ))}
        </div>
        <Problem>{message("treatment")}</Problem>
      </Section>
    </>
  );
}

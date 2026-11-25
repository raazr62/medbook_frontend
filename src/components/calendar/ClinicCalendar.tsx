import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MAX_MONTHS_AHEAD, monthFromNow, monthsUntil, type useOpenShifts } from "../../lib/clinicSlots";
import MonthCalendar from "./MonthCalendar";

type Props = {
  slots: ReturnType<typeof useOpenShifts>;
  selected?: Set<string>;
  onPick?: (key: string) => void;
  /** A date to open on, e.g. the one searched for. */
  startAt?: string | null;
};

/** Two months of a clinic's real availability, from this month on. */
export default function ClinicCalendar({ slots, selected, onPick, startAt }: Props) {
  const { t } = useTranslation();
  const [offset, setOffset] = useState(() =>
    startAt ? Math.min(Math.max(monthsUntil(startAt), 0), MAX_MONTHS_AHEAD - 1) : 0
  );

  if (slots.isLoading)
    return <div aria-busy="true" aria-label={t("common.loading")} className="h-72 animate-pulse rounded-2xl bg-gray-100" />;
  if (slots.isError)
    return (
      <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {t("calendar.failed")}{" "}
        <button type="button" onClick={() => slots.refetch()} className="cursor-pointer font-semibold underline">
          {t("common.tryAgain")}
        </button>
      </p>
    );

  const arrow = (step: 1 | -1, label: string, isDisabled: boolean) => {
    const Icon = step === 1 ? ChevronRight : ChevronLeft;
    return (
      <button
        type="button"
        aria-label={label}
        disabled={isDisabled}
        onClick={() => setOffset((current) => current + step)}
        className="cursor-pointer rounded-lg border border-gray-200 p-1.5 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Icon size={16} className="rtl:rotate-180" />
      </button>
    );
  };

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <li className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-full border border-sky-300 bg-sky-50" /> {t("calendar.open")}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-full bg-gray-100" /> {t("calendar.closed")}
          </li>
        </ul>
        <div className="flex gap-1">
          {arrow(-1, t("calendar.previous"), offset === 0)}
          {arrow(1, t("calendar.next"), offset >= MAX_MONTHS_AHEAD - 1)}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((next) => (
          <div key={next} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:p-5">
            <MonthCalendar
              month={monthFromNow(offset + next)}
              isOpen={(key) => slots.shiftsOn(key).length > 0}
              selected={selected}
              onPick={onPick}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

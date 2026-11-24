import { useTranslation } from "react-i18next";
import { dateKey } from "../../lib/clinicSlots";

type Props = {
  /** Any day of the month to show. */
  month: Date;
  isOpen: (key: string) => boolean;
  selected?: Set<string>;
  /** Makes open days clickable. */
  onPick?: (key: string) => void;
};

// 4 January 1970 was a Sunday.
const WEEKDAYS = Array.from({ length: 7 }, (_, index) => new Date(1970, 0, 4 + index));

/** One month of a clinic's calendar: open days stand out, other days are muted. */
export default function MonthCalendar({ month, isOpen, selected, onPick }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = new Date(year, index, 1).getDay();
  const days = Array.from({ length: new Date(year, index + 1, 0).getDate() }, (_, day) => new Date(year, index, day + 1));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const number = new Intl.NumberFormat(locale);

  return (
    <div role="group" aria-label={title} className="w-full">
      <h3 className="mb-4 text-center text-sm font-semibold text-gray-800">{title}</h3>
      <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium text-gray-400">
        {WEEKDAYS.map((day) => (
          <span key={day.getDay()}>{weekday.format(day)}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {Array.from({ length: blanks }, (_, blank) => (
          <span key={`blank-${blank}`} />
        ))}
        {days.map((day) => {
          const key = dateKey(day);
          const open = isOpen(key);
          const isSelected = selected?.has(key) ?? false;
          const label = `${full.format(day)}: ${t(open ? "calendar.open" : "calendar.closed")}`;
          const look = `mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs transition ${
            isSelected
              ? "bg-sky-500 font-semibold text-white"
              : open
                ? "border border-sky-300 bg-sky-50 font-semibold text-sky-700"
                : "text-gray-300"
          }`;
          return onPick ? (
            <button
              key={key}
              type="button"
              // A chosen day that filled up meanwhile can still be taken off.
              disabled={!open && !isSelected}
              aria-pressed={isSelected}
              aria-label={label}
              onClick={() => onPick(key)}
              className={`${look} ${open && !isSelected ? "cursor-pointer hover:bg-sky-100" : isSelected ? "cursor-pointer" : "cursor-not-allowed"}`}
            >
              {number.format(day.getDate())}
            </button>
          ) : (
            <span key={key} role="img" aria-label={label} className={look}>
              {number.format(day.getDate())}
            </span>
          );
        })}
      </div>
    </div>
  );
}

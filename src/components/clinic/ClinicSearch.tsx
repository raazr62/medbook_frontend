import { useId, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { clinicSearchPath, type ClinicSearchInput } from "../../lib/clinicSearch";
import { firstBookableDay } from "../../lib/clinicSlots";

type Props = {
  location?: string;
  date?: string;
  /** Where a search leads, e.g. to keep the filters of the page it is on. */
  pathFor?: (search: ClinicSearchInput) => string;
  className?: string;
};

/** Find clinics by place, by free date, or both. Empty fields are simply left out. */
export default function ClinicSearch({ location: startLocation = "", date: startDate = "", pathFor = clinicSearchPath, className = "" }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const id = useId();
  const [location, setLocation] = useState(startLocation);
  const [date, setDate] = useState(startDate);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(pathFor({ location, date }));
  };

  const field = "flex min-w-0 flex-1 flex-col px-4 py-3 sm:py-2";
  const label = "mb-1 text-xs font-semibold text-gray-700";
  const input = "w-full bg-transparent text-sm text-gray-600 outline-none placeholder:text-gray-400";

  return (
    <form
      role="search"
      onSubmit={submit}
      className={`flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-lg focus-within:ring-2 focus-within:ring-sky-200 sm:flex-row sm:items-center sm:gap-1 sm:p-2 ${className}`}
    >
      <div className={`${field} border-b border-gray-100 sm:border-e sm:border-b-0 sm:border-gray-200`}>
        <label htmlFor={`${id}-location`} className={label}>{t("search.location")}</label>
        <input
          id={`${id}-location`}
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={t("search.locationPlaceholder")}
          maxLength={100}
          autoComplete="off"
          className={input}
        />
      </div>
      <div className={`${field} border-b border-gray-100 sm:border-b-0`}>
        <label htmlFor={`${id}-date`} className={label}>{t("search.date")}</label>
        <input
          id={`${id}-date`}
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          min={firstBookableDay()}
          className={`${input} [color-scheme:light]`}
        />
      </div>
      <button
        type="submit"
        className="flex shrink-0 cursor-pointer items-center justify-center gap-2 bg-primary px-7 py-4 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95 sm:rounded-xl lg:py-5"
      >
        <Search size={18} /> {t("search.submit")}
      </button>
    </form>
  );
}

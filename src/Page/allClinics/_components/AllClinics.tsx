import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import ClinicCard, { CLINIC_GRID, ClinicCardSkeleton } from "../../../components/clinic/ClinicCard";
import ClinicSearch from "../../../components/clinic/ClinicSearch";
import Pagination from "../../../components/common/Pagination";
import { CLINICS_PER_PAGE, ClinicApiError, getClinics } from "../../../lib/clinicApi";
import { toClinicCard } from "../../../lib/clinicDisplay";
import { CLINIC_SORTS, clinicSearchPath, readClinicSearch, toSearchDate, type ClinicSearchInput } from "../../../lib/clinicSearch";
import { fromDateKey } from "../../../lib/clinicSlots";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

const TREATMENT_FILTERS = ["", "HD", "HDF"] as const;

function AllClinics() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [sortOpen, setSortOpen] = useState<boolean>(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // The link holds the whole search, so it can be shared and Back works.
  const [searchParams] = useSearchParams();
  const search = readClinicSearch(searchParams);
  const { location, date, treatment, sort } = search;
  /** The same search with a change, from its first page. */
  const pathWith = (change: ClinicSearchInput) => clinicSearchPath({ ...search, page: 1, ...change });

  const { data, isLoading, isError, error, isPlaceholderData } = useQuery({
    queryKey: ["clinics", search],
    queryFn: () => getClinics(search),
    placeholderData: keepPreviousData,
    // A wrong date in the link won't get better by asking again.
    retry: (count, failure) => !(failure instanceof ClinicApiError && failure.status === 400) && count < 2,
  });

  const clinics = data?.clinics.map(toClinicCard) ?? [];
  const pagination = data?.pagination;

  const realDate = toSearchDate(date);
  const dateText = realDate
    ? new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "full" }).format(fromDateKey(realDate))
    : "";
  const none = () => {
    if (treatment || !dateText) return t("clinic.public.none");
    return location ? t("search.noneInOn", { location, date: dateText }) : t("search.noneOn", { date: dateText });
  };
  const found = (count: number) => {
    if (location && dateText) return t("search.foundInOn", { count, location, date: dateText });
    if (dateText) return t("search.foundOn", { count, date: dateText });
    if (location) return t("clinic.public.foundIn", { count, location });
    return t("clinic.public.found", { count });
  };

  const lastPage = useRef(search.page);
  useEffect(() => {
    if (lastPage.current === search.page) return;
    lastPage.current = search.page;
    resultsRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [search.page]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen py-6">
      {/* A new search in the link refills the form. */}
      <ClinicSearch
        key={`${location}|${date}`}
        location={location}
        date={realDate ?? ""}
        pathFor={pathWith}
        className="mb-8 border border-gray-100 !shadow-sm"
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="text-gray-700 font-medium text-sm">{t("search.filters")}</span>
        <div className="flex flex-wrap items-center gap-2 bg-white border border-gray-200 rounded-3xl px-2 py-1.5 shadow-sm">
          {TREATMENT_FILTERS.map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={treatment === code}
              onClick={() => navigate(pathWith({ treatment: code }))}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                treatment === code ? "bg-linear-to-br from-sky-400 to-sky-500 text-white" : "text-gray-500"
              }`}
            >
              {code ? t(`account.bookings.treatments.${code}`) : t("search.allDialysis")}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-auto bg-gray-200/60 mt-5 mb-5"></div>

      {/* Header Row */}
      <div ref={resultsRef} className="flex scroll-mt-28 flex-wrap items-center justify-between gap-3 mb-6">
        <div aria-live="polite" className="min-w-0">
          <h2 className="text-xl font-semibold break-words text-gray-800">{pagination && found(pagination.total)}</h2>
          {pagination && pagination.pages > 1 && (
            <p className="mt-1 text-sm text-gray-500">
              {t("pagination.range", {
                from: (pagination.page - 1) * pagination.page_size + 1,
                to: Math.min(pagination.page * pagination.page_size, pagination.total),
                total: pagination.total,
              })}
            </p>
          )}
        </div>
        <div ref={sortRef} className="relative">
          <button
            type="button"
            aria-expanded={sortOpen}
            onClick={() => setSortOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm text-gray-600 font-medium hover:text-gray-900 transition-colors cursor-pointer"
          >
            {t("search.sortBy")}{" "}
            <span className="text-gray-800 font-semibold">{t(`search.sorts.${sort}`)}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${sortOpen ? "rotate-180" : ""}`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
          {sortOpen && (
            <div className="absolute end-0 top-8 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden z-20 w-36 py-1">
              {CLINIC_SORTS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setSortOpen(false);
                    navigate(pathWith({ sort: option }));
                  }}
                  className={`w-full text-start px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                    sort === option
                      ? "bg-sky-50 text-sky-600 font-semibold"
                      : "text-gray-700 hover:bg-sky-50 hover:text-sky-500"
                  }`}
                >
                  {t(`search.sorts.${option}`)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="h-px w-auto bg-gray-200/60 md:mb-14 mb-8"></div>

      {/* Cards Grid */}
      {isLoading && (
        <div aria-busy aria-label={t("common.loading")} className={CLINIC_GRID}>
          {Array.from({ length: CLINICS_PER_PAGE }, (_, index) => <ClinicCardSkeleton key={index} />)}
        </div>
      )}

      {isError && (
        <div className="text-center text-red-500 font-medium py-10">
          {error instanceof Error ? error.message : t("search.failed")}
        </div>
      )}

      {data && !clinics.length && (
        <div className="text-center text-gray-500 font-medium py-10">
          <p>{none()}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1">
            {date && location && (
              <Link to={pathWith({ date: "" })} className="text-sm font-semibold text-sky-600 hover:underline">
                {t("search.anyDate", { location })}
              </Link>
            )}
            {(date || location || treatment) && (
              <Link to={clinicSearchPath({})} className="text-sm font-semibold text-sky-600 hover:underline">
                {t("clinic.public.showAll")}
              </Link>
            )}
          </div>
        </div>
      )}

      {clinics.length > 0 && (
        <motion.div
          key={JSON.stringify([pagination, clinics[0].id])}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          aria-busy={isPlaceholderData}
          className={`${CLINIC_GRID} transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
        >
          {clinics.map((clinic) => (
            <motion.div key={clinic.id} variants={cardVariants}>
              <ClinicCard clinic={clinic} date={realDate ?? undefined} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {pagination && <Pagination page={pagination.page} pages={pagination.pages} pathFor={(page) => pathWith({ page })} />}
    </div>
  );
}

export default AllClinics;

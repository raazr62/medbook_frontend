import { useState, useMemo, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import ClinicCard from "../../../components/clinic/ClinicCard";
import ClinicSearch from "../../../components/clinic/ClinicSearch";
import { ClinicApiError, getClinics, searchClinics } from "../../../lib/clinicApi";
import { toClinicCard, type ClinicCardData } from "../../../lib/clinicDisplay";
import { clinicSearchPath, toSearchDate } from "../../../lib/clinicSearch";
import { fromDateKey } from "../../../lib/clinicSlots";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};


const filterOptions: string[] = ["All Dialysis", "Dialysis HD", "Dialysis HDF"];
const sortOptions: string[] = ["Rating", "Distance", "Price"];

const parseNumericValue = (val: unknown): number => {
  if (val === null || val === undefined) return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  const str = String(val).trim();
  if (!str) return 0;
  const match = str.match(/\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : 0;
};

const getClinicMinPrice = (clinic: ClinicCardData): number => {
  const prices = clinic.treatments
    .map((t) => parseNumericValue(t.price))
    .filter((p) => p > 0);
  return prices.length > 0 ? Math.min(...prices) : Infinity;
};

const getClinicDistance = (clinic: ClinicCardData): number => {
  const dist = parseNumericValue(clinic.distance);
  return dist > 0 ? dist : Infinity;
};

function AllClinics() {
  const { t, i18n } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<string>("All Dialysis");
  const [sortBy, setSortBy] = useState<string>("Rating");
  const [sortOpen, setSortOpen] = useState<boolean>(false);
  const sortRef = useRef<HTMLDivElement>(null);

  const [searchParams] = useSearchParams();
  const searchedLocation = searchParams.get("location")?.trim() ?? "";
  const searchedDate = searchParams.get("date")?.trim() ?? "";
  const search = { location: searchedLocation, date: searchedDate };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["clinics", search],
    queryFn: () => (searchedLocation || searchedDate ? searchClinics(search) : getClinics()),
    // A wrong date in the link won't get better by asking again.
    retry: (count, failure) => !(failure instanceof ClinicApiError && failure.status === 400) && count < 2,
  });

  const clinics = useMemo(() => data?.clinics.map(toClinicCard) ?? [], [data?.clinics]);

  const realDate = toSearchDate(searchedDate);
  const dateText = realDate
    ? new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "full" }).format(fromDateKey(realDate))
    : "";
  const none = () => {
    if (clinics.length || !dateText) return t("clinic.public.none"); // hidden by the filter, or no date asked
    return searchedLocation
      ? t("search.noneInOn", { location: searchedLocation, date: dateText })
      : t("search.noneOn", { date: dateText });
  };
  const found = (count: number) => {
    if (searchedLocation && dateText) return t("search.foundInOn", { count, location: searchedLocation, date: dateText });
    if (dateText) return t("search.foundOn", { count, date: dateText });
    if (searchedLocation) return t("clinic.public.foundIn", { count, location: searchedLocation });
    return t("clinic.public.found", { count });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortedClinics = useMemo(() => {
    const filtered = clinics.filter((clinic) => {
      if (activeFilter === "All Dialysis") return true;
      return clinic.treatments.some((treatment) => treatment.name === activeFilter);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "Rating") {
        return b.rating - a.rating; // Highest rating first
      }
      if (sortBy === "Distance") {
        return getClinicDistance(a) - getClinicDistance(b); // Closest first
      }
      if (sortBy === "Price") {
        return getClinicMinPrice(a) - getClinicMinPrice(b); // Lowest price first
      }
      return 0;
    });
  }, [clinics, activeFilter, sortBy]);

  return (
    <div className="min-h-screen py-6">
      {/* A new search in the link refills the form. */}
      <ClinicSearch
        key={`${searchedLocation}|${searchedDate}`}
        location={searchedLocation}
        date={realDate ?? ""}
        className="mb-8 border border-gray-100 !shadow-sm"
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="text-gray-700 font-medium text-sm">Filters</span>
        <div className="flex flex-wrap items-center gap-2 bg-white border border-gray-200 rounded-3xl px-2 py-1.5 shadow-sm">
          {filterOptions.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
              style={
                activeFilter === filter
                  ? { background: "linear-gradient(135deg, #38bdf8, #0ea5e9)", color: "white" }
                  : { color: "#6b7280", background: "transparent" }
              }
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-auto bg-gray-200/60 mt-5 mb-5"></div>

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 aria-live="polite" className="min-w-0 text-xl font-semibold break-words text-gray-800">
          {data && found(sortedClinics.length)}
        </h2>
        <div ref={sortRef} className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm text-gray-600 font-medium hover:text-gray-900 transition-colors cursor-pointer"
          >
            Sort by:{" "}
            <span className="text-gray-800 font-semibold">{sortBy}</span>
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
            <div className="absolute right-0 top-8 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden z-20 w-36 py-1">
              {sortOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setSortBy(opt);
                    setSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                    sortBy === opt
                      ? "bg-sky-50 text-sky-600 font-semibold"
                      : "text-gray-700 hover:bg-sky-50 hover:text-sky-500"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="h-px w-auto bg-gray-200/60 md:mb-14 mb-8"></div>

      {/* Cards Grid */}
      {isLoading && (
        <div className="text-center text-gray-500 font-medium py-10">
          Loading clinics...
        </div>
      )}

      {isError && (
        <div className="text-center text-red-500 font-medium py-10">
          {error instanceof Error ? error.message : "Unable to load clinics."}
        </div>
      )}

      {!isLoading && !isError && sortedClinics.length === 0 && (
        <div className="text-center text-gray-500 font-medium py-10">
          <p>{none()}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1">
            {searchedDate && searchedLocation && (
              <Link to={clinicSearchPath({ location: searchedLocation })} className="text-sm font-semibold text-sky-600 hover:underline">
                {t("search.anyDate", { location: searchedLocation })}
              </Link>
            )}
            {(searchedDate || searchedLocation) && (
              <Link to={clinicSearchPath({})} className="text-sm font-semibold text-sky-600 hover:underline">
                {t("clinic.public.showAll")}
              </Link>
            )}
          </div>
        </div>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {sortedClinics.map((clinic) => (
          <motion.div key={clinic.id} variants={cardVariants}>
            <ClinicCard clinic={clinic} date={realDate ?? undefined} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export default AllClinics;

import { Link, useNavigate } from "react-router-dom";
import { Building2, CalendarCheck, CircleCheck, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ClinicCardData } from "../../lib/clinicDisplay";
import { clinicDetailsPath } from "../../lib/clinicSearch";
import FacilityIcon from "./FacilityIcon";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-100/50 p-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} className="h-4 w-4" viewBox="0 0 20 20" fill={star - 0.5 <= rating ? "#FBBF24" : "#D1D5DB"} aria-hidden>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="ms-1 text-sm font-semibold text-gray-700">{rating}</span>
    </div>
  );
}

export const CLINIC_GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6";

const MAX_BADGES = 2;
const MAX_AMENITIES = 4;
const MAX_TREATMENTS = 2;

/** "European Health Insurance Card (EHIC)" -> "EHIC" */
const shortName = (name: string) => name.match(/\(([^)]+)\)/)?.[1] ?? name;

/** At most `max` entries, where the last one may be a "+2 more". */
const fit = <T,>(entries: T[], max: number) =>
  entries.length > max ? { shown: entries.slice(0, max - 1), hidden: entries.slice(max - 1) } : { shown: entries, hidden: [] };

export function ClinicCardSkeleton() {
  return <div className="h-157 animate-pulse rounded-2xl bg-gray-100" />;
}

/** A clinic on the home page and on See All Clinics. Every row keeps its height, so all cards are equally tall. */
export default function ClinicCard({ clinic, date }: { clinic: ClinicCardData; /** Searched for. */ date?: string }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const path = clinicDetailsPath(clinic.id, date);
  const shifts = clinic.freeShifts.map((shift) => t(`account.bookings.shifts.${shift}`));
  const freeShifts = t("search.freeShifts", { shifts: new Intl.ListFormat(i18n.resolvedLanguage || "en").format(shifts) });
  const place = [clinic.location, clinic.distance].filter(Boolean).join(" | ");
  const amenities = fit(clinic.amenities, MAX_AMENITIES);
  const moreBadges = clinic.badges.slice(MAX_BADGES);
  const moreTreatments = clinic.treatments.slice(MAX_TREATMENTS);

  return (
    <div
      onClick={() => navigate(path)}
      className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:border-sky-200 hover:shadow-md"
    >
      <div className="p-3 pb-0">
        <div className="flex h-75 items-center justify-center overflow-hidden rounded-xl bg-sky-50 text-sky-200">
          {clinic.image ? (
            <img
              src={clinic.image}
              alt={clinic.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <Building2 size={64} aria-hidden />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 pt-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <h3 title={clinic.name} className="line-clamp-2 min-w-0 text-lg leading-7 font-bold break-words text-sky-500 transition-colors group-hover:text-sky-600">
            {clinic.name}
          </h3>
          <StarRating rating={clinic.rating} />
        </div>

        <p className="flex h-10 items-start gap-1.5 text-sm text-gray-500">
          {place && <MapPin size={15} className="mt-0.5 shrink-0 text-gray-400" />}
          <span title={place} className="line-clamp-2 min-w-0 break-words">{place}</span>
        </p>

        {date && (
          <p className="flex h-5 items-center gap-1.5 text-sm font-medium text-emerald-700">
            {shifts.length > 0 && (
              <>
                <CalendarCheck size={15} className="shrink-0" />
                <span title={freeShifts} className="truncate">{freeShifts}</span>
              </>
            )}
          </p>
        )}

        <div className="flex h-5 items-center gap-3 text-sm font-medium text-sky-500">
          {clinic.badges.slice(0, MAX_BADGES).map((badge, index) => (
            <span key={`${badge}-${index}`} title={badge} className="flex min-w-0 items-center gap-1">
              <CircleCheck size={15} className="shrink-0 text-green-400" /> <span className="truncate">{shortName(badge)}</span>
            </span>
          ))}
          {moreBadges.length > 0 && (
            <span title={moreBadges.join(", ")} className="shrink-0 text-xs text-gray-500">
              {t("clinic.public.more", { count: moreBadges.length })}
            </span>
          )}
        </div>

        <div className="grid h-9 grid-cols-2 content-start gap-x-4 gap-y-1 text-xs text-gray-500">
          {amenities.shown.map((amenity, index) => (
            <span key={`${amenity}-${index}`} title={amenity} className="flex min-w-0 items-center gap-1">
              <FacilityIcon label={amenity} /> <span className="truncate">{amenity}</span>
            </span>
          ))}
          {amenities.hidden.length > 0 && (
            <span title={amenities.hidden.join(", ")}>{t("clinic.public.more", { count: amenities.hidden.length })}</span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-gray-100 pt-4">
          <div className="h-15 min-w-0 text-sm text-gray-500">
            {clinic.treatments.length > 0 && (
              <p title={moreTreatments.map((treatment) => `${treatment.name} ${treatment.price}`).join(", ")} className="mb-1 truncate text-xs text-gray-400">
                {t("clinic.public.perTreatment")}
                {moreTreatments.length > 0 && <> · {t("clinic.public.more", { count: moreTreatments.length })}</>}
              </p>
            )}
            {clinic.treatments.slice(0, MAX_TREATMENTS).map((treatment, index) => (
              <p key={`${treatment.name}-${index}`} title={treatment.name} className="flex gap-1">
                <span className="truncate">{treatment.name}</span> <span className="shrink-0">{treatment.price}</span>
              </p>
            ))}
          </div>
          <Link
            to={path}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-sky-400 to-sky-500 px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 active:scale-95"
          >
            {t("clinic.public.details")}
          </Link>
        </div>
      </div>
    </div>
  );
}

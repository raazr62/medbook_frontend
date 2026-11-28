import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BedDouble, ExternalLink, Landmark, MapPin, Utensils } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getNearbyPlaces, type ClinicDetailsItem, type NearbyKind } from "../../../lib/clinicApi";
import { nearbySearchUrl, placeUrl, toPosition } from "../../../lib/position";

// `search` is what Google Maps looks for behind "See more".
const KINDS = [
  { id: "visit", icon: Landmark, search: "attractions" },
  { id: "stay", icon: BedDouble, search: "hotels" },
  { id: "eat", icon: Utensils, search: "restaurants" },
] as const satisfies { id: NearbyKind; icon: typeof Landmark; search: string }[];

const HOUR = 60 * 60 * 1000;

/** Places to visit, stay and eat around the clinic's pin. Nothing is shown without a pin. */
export default function NearbyPlaces({ clinic }: { clinic?: ClinicDetailsItem }) {
  const { t, i18n } = useTranslation();
  const baseId = useId();
  const [kind, setKind] = useState<NearbyKind>("visit");
  const locale = i18n.resolvedLanguage || "en";
  const position = toPosition(clinic?.latitude, clinic?.longitude);

  const { data: places, isLoading, isError, refetch } = useQuery({
    queryKey: ["clinic-nearby", clinic?.id, kind, locale],
    queryFn: () => getNearbyPlaces(clinic!.id, kind),
    enabled: Boolean(clinic && position),
    staleTime: HOUR,
    retry: false,
  });

  if (!clinic || !position) return null;

  const distance = (metres: number) =>
    metres < 1000
      ? new Intl.NumberFormat(locale, { style: "unit", unit: "meter" }).format(Math.max(10, Math.round(metres / 10) * 10))
      : new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", maximumFractionDigits: 1 }).format(metres / 1000);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const forward = document.documentElement.dir === "rtl" ? -step : step;
    const next = KINDS[(index + forward + KINDS.length) % KINDS.length].id;
    setKind(next);
    document.getElementById(`${baseId}-${next}`)?.focus();
  };

  return (
    <section className="border-t border-gray-100 pt-8">
      <h2 className="mb-4 text-base font-semibold text-gray-800">{t("clinic.nearby.title")}</h2>

      <div role="tablist" aria-label={t("clinic.nearby.title")} className="flex items-center gap-6">
        {KINDS.map(({ id, icon: Icon }, index) => {
          const isActive = kind === id;
          return (
            <button
              key={id}
              id={`${baseId}-${id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setKind(id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className="group flex cursor-pointer flex-col items-center gap-1.5"
            >
              <span
                className={`rounded-xl border p-3 transition-all ${
                  isActive
                    ? "border-sky-200 bg-sky-50 text-sky-500"
                    : "border-gray-100 bg-gray-50 text-gray-400 group-hover:border-gray-200"
                }`}
              >
                <Icon size={20} />
              </span>
              <span className={`text-xs font-medium ${isActive ? "text-sky-600" : "text-gray-500"}`}>
                {t(`clinic.nearby.${id}`)}
              </span>
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${kind}`} className="mt-5">
        {isLoading && (
          <div aria-busy="true" className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        )}
        {isError && (
          <p role="status" className="text-sm text-gray-500">
            {t("clinic.nearby.failed")}{" "}
            <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold text-sky-600 hover:underline">
              {t("common.tryAgain")}
            </button>
          </p>
        )}
        {places?.length === 0 && <p className="text-sm text-gray-500">{t("clinic.nearby.empty")}</p>}
        {Boolean(places?.length) && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {places?.map((place) => (
              <li key={`${place.name},${place.latitude},${place.longitude}`}>
                <a
                  href={placeUrl(place.name, place)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5 transition hover:border-sky-200 hover:bg-sky-50/50"
                >
                  <MapPin size={18} className="shrink-0 text-sky-500" />
                  <span className="min-w-0 flex-1 text-sm font-medium break-words text-gray-800">{place.name}</span>
                  <span className="shrink-0 text-xs text-gray-500">{distance(place.distance_m)}</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <a
            href={nearbySearchUrl(KINDS.find(({ id }) => id === kind)!.search, position)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-sky-600 hover:underline"
          >
            <ExternalLink size={13} /> {t("clinic.nearby.more")}
          </a>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:underline"
          >
            {t("clinic.nearby.source")}
          </a>
        </div>
      </div>
    </section>
  );
}

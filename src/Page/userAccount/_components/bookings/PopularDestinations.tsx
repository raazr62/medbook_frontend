import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  POPULAR_DESTINATIONS,
  countryName,
  destinationSearchPath,
} from "../../../../lib/destinations";

const arrowButton =
  "w-10 h-10 sm:w-11 sm:h-11 inline-flex items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm transition hover:bg-sky-600 disabled:bg-sky-200 disabled:cursor-not-allowed cursor-pointer";

/** Horizontally scrolling destination cards with previous/next arrows. */
const PopularDestinations = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    // scrollLeft is negative in right-to-left layouts.
    const scrolled = Math.abs(track.scrollLeft);
    setCanPrev(scrolled > 4);
    setCanNext(scrolled + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows]);

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const rtl = getComputedStyle(track).direction === "rtl";
    track.scrollBy({ left: (rtl ? -direction : direction) * track.clientWidth, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="popular-destinations">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h3 id="popular-destinations" className="text-lg sm:text-xl font-semibold text-gray-900">
          {t("account.bookings.destinations.title")}
        </h3>
        <div className="flex gap-2">
          <button type="button" aria-label={t("account.bookings.destinations.previous")} className={arrowButton} disabled={!canPrev} onClick={() => scrollByPage(-1)}>
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <button type="button" aria-label={t("account.bookings.destinations.next")} className={arrowButton} disabled={!canNext} onClick={() => scrollByPage(1)}>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={updateArrows}
        className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {POPULAR_DESTINATIONS.map((destination) => (
          <Link
            key={destination.country}
            to={destinationSearchPath(destination)}
            className="group snap-start shrink-0 basis-[78%] sm:basis-[calc((100%-1.25rem)/2)] xl:basis-[calc((100%-2.5rem)/3)]"
          >
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-gray-100">
              <img
                src={destination.image}
                alt={`${destination.city}, ${countryName(destination, locale)}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute start-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-gray-700 backdrop-blur">
                {destination.city}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-base font-semibold text-gray-900">{countryName(destination, locale)}</p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 opacity-80 group-hover:opacity-100">
                {t("account.bookings.destinations.findClinics")}{" "}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default PopularDestinations;

import { Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import ClinicSearch from "../../../components/clinic/ClinicSearch";
import type { LandingHero } from "../../../lib/landingApi";
import { phoneHref } from "../../../lib/siteApi";

const PhoneCard = ({ hero, className }: { hero: LandingHero; className: string }) => (
  <a
    href={phoneHref(hero.phone)}
    className={`absolute flex min-w-44 items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg ${className}`}
  >
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#22D3BB] text-white lg:h-10 lg:w-10">
      <Phone size={18} aria-hidden />
    </span>
    <span>
      {hero.phone_label && <span className="block text-[0.7rem] font-medium text-gray-400">{hero.phone_label}</span>}
      <span dir="ltr" className="block text-sm font-bold whitespace-nowrap text-secondary">{hero.phone}</span>
    </span>
  </a>
);

const ClinicCount = ({ hero }: { hero: LandingHero }) => {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex max-w-[280px] flex-col gap-2 rounded-2xl bg-white px-5 py-4 shadow-md lg:mx-0 lg:mt-10">
      {hero.photos.length > 0 && (
        <div className="flex items-center">
          {hero.photos.map((src, index) => (
            <img
              key={src}
              src={src}
              alt=""
              style={{ zIndex: hero.photos.length - index }}
              className={`relative h-9 w-9 rounded-full border-2 border-white object-cover ${index ? "-ms-2.5" : ""}`}
            />
          ))}
          <span className="-ms-2.5 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-linear-to-br from-sky-400 to-cyan-500 text-xs font-bold text-white">
            +
          </span>
        </div>
      )}
      <p className="text-[0.8rem] leading-snug font-medium text-gray-500">
        {t("home.bookFrom")} <span className="font-bold text-gray-700">{hero.clinic_count}</span> {hero.clinic_count_text}
      </p>
    </div>
  );
};

export default function HeroSection({ hero, isLoading }: { hero?: LandingHero; isLoading: boolean }) {
  const { t } = useTranslation();

  return (
    <section className="gradient relative w-full overflow-hidden rounded-2xl">
      <div className="mt-16 w-full md:mt-24">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Phones and tablets: the photo comes first */}
          {(isLoading || hero?.image) && (
            <div className="relative flex min-h-70 w-full items-end justify-center pt-6 lg:hidden">
              {hero?.image && (
                <img src={hero.image} alt="" className="max-h-75 w-full max-w-xs object-contain object-top drop-shadow-xl sm:max-w-sm" />
              )}
              {hero?.phone && <PhoneCard hero={hero} className="bottom-4 left-1/2 -translate-x-1/2" />}
            </div>
          )}

          <div className="flex flex-col gap-5 py-8 lg:min-h-[600px] lg:max-w-3xl lg:gap-6 lg:py-14">
            {isLoading ? (
              <div aria-busy="true" aria-label={t("common.loading")} className="space-y-3">
                <div className="h-24 animate-pulse rounded-2xl bg-white/50" />
                <div className="h-5 w-2/3 animate-pulse rounded-full bg-white/50 max-lg:mx-auto" />
              </div>
            ) : (
              <div className="text-center lg:text-start">
                <h1
                  className="text-[1.8rem] leading-tight font-bold whitespace-pre-line text-gray-800 sm:text-[2.2rem] lg:text-[2.6rem]"
                  style={{ fontFamily: "'Georgia', serif" }}
                >
                  {hero?.title || t("home.title")}
                </h1>
                {hero?.subtitle && <p className="mt-3 text-sm text-gray-500 lg:text-[0.97rem]">{hero.subtitle}</p>}
              </div>
            )}

            <ClinicSearch className="lg:mt-2" />
            {hero?.clinic_count && <ClinicCount hero={hero} />}
          </div>
        </div>

        {/* Desktop photo */}
        {hero?.image && (
          <div className="pointer-events-none absolute right-30 bottom-0 hidden h-full items-end justify-end select-none lg:flex">
            <img src={hero.image} alt="" className="h-[95%] max-h-[560px] object-contain object-top drop-shadow-xl" />
            {hero.phone && <PhoneCard hero={hero} className="pointer-events-auto right-[57%] bottom-30" />}
          </div>
        )}
      </div>
    </section>
  );
}

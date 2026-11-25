import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { initialsOf } from "../../../lib/initials";
import type { Landing, LandingReview } from "../../../lib/landingApi";

const Portrait = ({ review }: { review: LandingReview }) =>
  review.photo ? (
    <img src={review.photo} alt="" className="h-full w-full object-cover" />
  ) : (
    <span className="flex h-full w-full items-center justify-center bg-sky-100 font-semibold text-sky-700">{initialsOf(review.name)}</span>
  );

/** Any number of reviews: a list to choose from, and the chosen one in full. */
export default function Reviews({ reviews }: { reviews: NonNullable<Landing["reviews"]> }) {
  const { t } = useTranslation();
  const { items } = reviews;
  const [chosenId, setChosenId] = useState<number | null>(null);
  // Falls back when the chosen one was hidden meanwhile; starts in the middle of the list.
  const active = items.find(({ id }) => id === chosenId) ?? items[Math.floor((items.length - 1) / 2)];

  return (
    <section className="flex w-full flex-col items-center bg-white px-4 sm:px-6">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 text-center sm:mb-16">
          <h2 className="text-3xl font-bold text-[#4fc3f7] sm:text-4xl lg:text-5xl">{reviews.title}</h2>
          <p className="mt-3 text-xs font-semibold tracking-[0.25em] text-gray-400 sm:mt-4">{reviews.subtitle}</p>
        </div>

        <div className="flex flex-col items-stretch gap-8 lg:flex-row lg:items-center lg:gap-16">
          {items.length > 1 && (
            <ul
              aria-label={reviews.title}
              className="-mx-1 flex shrink-0 gap-4 overflow-x-auto p-1 lg:mx-0 lg:max-h-[430px] lg:w-[400px] lg:flex-col lg:gap-5 lg:overflow-x-hidden lg:overflow-y-auto lg:border-e lg:border-[#d0eef9] lg:pe-8"
            >
              {items.map((review) => {
                const isActive = review.id === active.id;
                return (
                  <li key={review.id} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setChosenId(review.id)}
                      className={`flex w-full min-w-[220px] cursor-pointer items-center gap-4 rounded-2xl p-4 text-start transition ${
                        isActive ? "bg-white shadow-[0_6px_20px_rgba(0,0,0,0.08)]" : "hover:bg-sky-50/60"
                      }`}
                    >
                      <span
                        className={`shrink-0 overflow-hidden rounded-full border-[3px] transition-all ${
                          isActive ? "h-16 w-16 border-[#e3f7fd]" : "h-13 w-13 border-[#e0e0e0]"
                        }`}
                      >
                        <Portrait review={review} />
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-sm font-bold break-words uppercase sm:text-base ${isActive ? "text-[#1a1a2e]" : "text-gray-600"}`}>
                          {review.name}
                        </span>
                        {review.location && <span className="mt-1 block text-xs text-gray-400 sm:text-sm">{review.location}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div aria-live="polite" className={`min-w-0 flex-1 ${items.length > 1 ? "" : "mx-auto max-w-2xl text-center"}`}>
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Quote size={44} aria-hidden className={`mb-3 rotate-180 fill-[#c9edf8] text-[#c9edf8] ${items.length > 1 ? "" : "mx-auto"}`} />
                <blockquote className="text-sm leading-relaxed break-words whitespace-pre-line text-gray-600 sm:text-base lg:text-[17px]">
                  {active.text}
                </blockquote>
                {items.length === 1 && (
                  <figcaption className="mt-4 text-sm font-semibold text-gray-700">
                    {[active.name, active.location].filter(Boolean).join(", ")}
                  </figcaption>
                )}
                <p
                  role="img"
                  aria-label={t("home.rating", { rating: active.rating })}
                  className={`mt-6 flex gap-1 ${items.length > 1 ? "" : "justify-center"}`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={22} className={star <= active.rating ? "fill-[#f5a623] text-[#f5a623]" : "fill-[#e0e0e0] text-[#e0e0e0]"} />
                  ))}
                </p>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useReviews } from "../../lib/reviewApi";
import Pagination from "../common/Pagination";
import Score from "./Score";
import Stars from "./Stars";

/** A clinic's reviews with their average; "me" is the signed-in owner's clinic. */
export default function ReviewList({ clinicId }: { clinicId: number | "me" }) {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);
  const { data, isLoading, isError, isPlaceholderData, refetch } = useReviews(clinicId, page);
  const day = new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "medium" });

  if (isLoading) {
    return (
      <div aria-busy="true" aria-label={t("common.loading")} className="space-y-3">
        {[1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-2xl bg-gray-100" />)}
      </div>
    );
  }
  if (isError || !data) {
    return (
      <p role="alert" className="text-sm text-gray-500">
        {t("reviews.loadFailed")}{" "}
        <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold text-sky-600 hover:underline">
          {t("common.tryAgain")}
        </button>
      </p>
    );
  }

  const showPage = (next: number) => {
    setPage(next);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={topRef} className="scroll-mt-32">
      <Score average={data.summary.average} count={data.summary.count} className="items-center" />
      {data.reviews.length > 0 && (
        <ul aria-busy={isPlaceholderData} className={`mt-4 space-y-3 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
          {data.reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-gray-100 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <span className="min-w-0 text-sm font-semibold break-words text-gray-800">{review.author || t("reviews.patient")}</span>
                <time dateTime={review.created_at} className="text-xs text-gray-500">{day.format(new Date(review.created_at))}</time>
              </div>
              <Stars rating={review.rating} size={14} />
              {review.comment && (
                <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line text-gray-600">{review.comment}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={data.pagination.page} pages={data.pagination.pages} onPage={showPage} />
    </div>
  );
}

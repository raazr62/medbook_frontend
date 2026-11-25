import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const item = "inline-flex size-9 items-center justify-center rounded-xl text-sm font-semibold transition-colors";
const link = `${item} border border-gray-200 bg-white text-gray-600 hover:border-sky-300 hover:text-sky-600`;

/** 1 … 4 [5] 6 … 12; a gap is `null`. */
const pageNumbers = (page: number, pages: number) => {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages);
  return shown.flatMap((n, index) => (index && n - shown[index - 1] > 1 ? [null, n] : [n]));
};

type Props = { page: number; pages: number; pathFor: (page: number) => string };

/** Links to the pages of a list. Left out when there is only one page. */
export default function Pagination({ page, pages, pathFor }: Props) {
  const { t } = useTranslation();
  if (pages < 2) return null;

  const step = (to: number, label: string, Icon: typeof ChevronLeft) =>
    to < 1 || to > pages ? (
      <span aria-hidden className={`${item} border border-gray-100 text-gray-300`}><Icon size={18} className="rtl:rotate-180" /></span>
    ) : (
      <Link to={pathFor(to)} aria-label={label} className={link}><Icon size={18} className="rtl:rotate-180" /></Link>
    );

  return (
    <nav aria-label={t("pagination.label")} className="mt-10 flex flex-wrap items-center justify-center gap-1 sm:gap-2">
      {step(page - 1, t("pagination.previous"), ChevronLeft)}
      {pageNumbers(page, pages).map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden className="w-5 text-center text-gray-400">…</span>
        ) : number === page ? (
          <span key={number} aria-current="page" className={`${item} bg-linear-to-br from-sky-400 to-sky-500 text-white`}>{number}</span>
        ) : (
          <Link key={number} to={pathFor(number)} aria-label={t("pagination.page", { number })} className={link}>{number}</Link>
        ),
      )}
      {step(page + 1, t("pagination.next"), ChevronRight)}
    </nav>
  );
}

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const item = "inline-flex size-9 items-center justify-center rounded-xl text-sm font-semibold transition-colors";
const target = `${item} cursor-pointer border border-gray-200 bg-white text-gray-600 hover:border-sky-300 hover:text-sky-600`;

/** 1 … 4 [5] 6 … 12; a gap is `null`. */
const pageNumbers = (page: number, pages: number) => {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages);
  return shown.flatMap((n, index) => (index && n - shown[index - 1] > 1 ? [null, n] : [n]));
};

type Props = { page: number; pages: number } & (
  | { /** The page is part of the link. */ pathFor: (page: number) => string; onPage?: never }
  | { onPage: (page: number) => void; pathFor?: never }
);

/** The pages of a list. Left out when there is only one. */
export default function Pagination({ page, pages, pathFor, onPage }: Props) {
  const { t } = useTranslation();
  if (pages < 2) return null;

  const to = (number: number, label: string, children: ReactNode) =>
    pathFor ? (
      <Link key={label} to={pathFor(number)} aria-label={label} className={target}>{children}</Link>
    ) : (
      <button key={label} type="button" onClick={() => onPage(number)} aria-label={label} className={target}>{children}</button>
    );
  const step = (number: number, label: string, Icon: typeof ChevronLeft) => {
    const icon = <Icon size={18} className="rtl:rotate-180" />;
    return number < 1 || number > pages
      ? <span aria-hidden className={`${item} border border-gray-100 text-gray-300`}>{icon}</span>
      : to(number, label, icon);
  };

  return (
    <nav aria-label={t("pagination.label")} className="mt-10 flex flex-wrap items-center justify-center gap-1 sm:gap-2">
      {step(page - 1, t("pagination.previous"), ChevronLeft)}
      {pageNumbers(page, pages).map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden className="w-5 text-center text-gray-400">…</span>
        ) : number === page ? (
          <span key={number} aria-current="page" className={`${item} bg-linear-to-br from-sky-400 to-sky-500 text-white`}>{number}</span>
        ) : (
          to(number, t("pagination.page", { number }), number)
        ),
      )}
      {step(page + 1, t("pagination.next"), ChevronRight)}
    </nav>
  );
}

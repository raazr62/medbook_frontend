import { useTranslation } from "react-i18next";
import Stars from "./Stars";

type Props = { average: number | null; count: number; className?: string };

/** A clinic's average and number of reviews. No reviews is not the same as zero stars. */
export default function Score({ average, count, className = "" }: Props) {
  const { t, i18n } = useTranslation();
  if (average === null || !count) {
    return <span className={`text-xs text-gray-500 ${className}`}>{t("reviews.none")}</span>;
  }
  const number = new Intl.NumberFormat(i18n.resolvedLanguage || "en", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <span className={`inline-flex gap-x-2 ${className}`}>
      <span className="inline-flex items-center gap-2 rounded-lg bg-amber-100/50 p-1.5 leading-4">
        <Stars rating={average} />
        <span className="text-sm font-semibold text-gray-700">{number.format(average)}</span>
      </span>
      <span className="text-xs text-gray-500">{t("reviews.count", { count })}</span>
    </span>
  );
}

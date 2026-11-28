import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const { t } = useTranslation();
  return (
    <span role="img" aria-label={t("reviews.stars", { rating })} className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} className={star - 0.5 <= rating ? "fill-amber-400 text-amber-400" : "fill-gray-300 text-gray-300"} />
      ))}
    </span>
  );
}

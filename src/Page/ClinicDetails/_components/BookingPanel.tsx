import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { ClinicDetailsItem } from "../../../lib/clinicApi";
import { bookingPath, toSearchDate } from "../../../lib/clinicSearch";
import { formatMoney, toPrice } from "../../../lib/money";

export default function BookingPanel({ clinic }: { clinic: ClinicDetailsItem }) {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const price = toPrice(clinic.per_treatment_price);

  return (
    <div className="sticky top-6 self-start bg-white rounded-2xl border border-gray-100 shadow-md p-5 flex flex-col gap-4">
      {price !== null && (
        <div className="flex flex-wrap items-baseline gap-1">
          <span className="text-3xl font-bold text-gray-900">{formatMoney(price, i18n.resolvedLanguage || "en")}</span>
          <span className="text-sm text-gray-400 font-normal">/ {t("clinic.public.perTreatment")}</span>
        </div>
      )}
      <Link
        to={bookingPath(clinic.id, toSearchDate(searchParams.get("date")))}
        className="w-full py-3 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 text-center bg-linear-to-br from-sky-400 to-sky-500"
      >
        {t("clinic.public.bookNow")}
      </Link>
      <p className="text-center text-xs text-gray-500">{t("booking.payAtClinic")}</p>
    </div>
  );
}

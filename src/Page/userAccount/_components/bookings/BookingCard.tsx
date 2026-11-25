import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  Clock,
  Download,
  Hourglass,
  MapPin,
  Package,
  RotateCcw,
  Star,
  type LucideIcon,
} from "lucide-react";
import Stars from "../../../../components/clinic/Stars";
import ReviewModal from "../ReviewModal";
import { isRtl } from "../../../../i18n";
import { tabById, type Booking } from "./bookingModel";
import { printReceipt } from "./printReceipt";
import { useBookingText } from "./useBookingText";

const InfoItem = ({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) => (
  <div className="min-w-0">
    <div className="flex items-center gap-1.5 mb-1 text-gray-400">
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span className="text-xs">{label}</span>
    </div>
    <p className="text-sm font-medium text-gray-700 break-words">{value}</p>
  </div>
);

const secondaryButton =
  "inline-flex items-center gap-1.5 text-xs font-medium rounded-lg px-4 py-2 transition-colors cursor-pointer";

const BookingCard = ({
  booking,
  onReviewSaved,
}: {
  booking: Booking;
  onReviewSaved: (message: string) => void;
}) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  const { t, details } = useBookingText();
  const text = details(booking);
  const clinicPath = booking.clinicId ? `/clinic-details/id/${booking.clinicId}` : "/see-all-clinic";

  const handleReceipt = () => {
    const lang = document.documentElement.lang || "en";
    printReceipt(booking, text, t, lang, isRtl(lang) ? "rtl" : "ltr");
  };

  return (
    <article className="bg-white rounded-2xl border border-gray-200 px-5 py-5 sm:px-6 hover:shadow-sm transition-shadow">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900 truncate">{text.clinicName}</h2>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ring-1 ${tabById(booking.tab).badgeClass}`}>
              {text.badge}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1 break-all">
            {t("account.bookings.bookingId", { id: booking.bookingId })}
          </p>
        </div>
        <span className="text-base font-semibold text-gray-900">{text.amount}</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
        <InfoItem icon={Package} label={t("account.bookings.treatmentType")} value={text.treatmentType} />
        <InfoItem icon={Calendar} label={t("account.bookings.treatmentDates")} value={text.treatmentDates} />
        <InfoItem icon={Clock} label={t("account.bookings.selectedShift")} value={text.selectedShift} />
        <InfoItem icon={MapPin} label={t("account.bookings.location")} value={text.location} />
      </div>

      <div className="border-t border-gray-100 mt-5 pt-4 flex flex-wrap items-center gap-3">
        {booking.tab === "requests" && (
          <p className="inline-flex items-center gap-1.5 text-xs text-amber-700">
            <Hourglass className="w-3.5 h-3.5" /> {t("account.bookings.awaitingClinic")}
          </p>
        )}

        {(booking.tab === "accepted" || booking.tab === "completed") && (
          <button
            type="button"
            onClick={handleReceipt}
            className={`${secondaryButton} bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100`}
          >
            <Download className="w-3.5 h-3.5" /> {t("account.bookings.downloadReceipt")}
          </button>
        )}

        {booking.tab === "completed" && booking.review && (
          <span className="inline-flex flex-wrap items-center gap-2 text-xs text-gray-500">
            {t("reviews.yours")} <Stars rating={booking.review.rating} size={14} />
            {!booking.review.is_visible && <span className="text-amber-700">{t("reviews.hidden")}</span>}
          </span>
        )}

        {booking.canReview && (
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            className={`${secondaryButton} bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100`}
          >
            <Star className="w-3.5 h-3.5" /> {booking.review ? t("reviews.edit") : t("reviews.leave")}
          </button>
        )}

        {booking.tab === "cancelled" && (
          <Link to={clinicPath} className={`${secondaryButton} bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100`}>
            <RotateCcw className="w-3.5 h-3.5" /> {t("account.bookings.bookAgain")}
          </Link>
        )}

        {booking.tab === "incomplete" && (
          <Link to={clinicPath} className={`${secondaryButton} bg-sky-500 text-white hover:bg-sky-600`}>
            {t("account.bookings.continueBooking")} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        )}
      </div>

      {reviewOpen && booking.clinicId && (
        <ReviewModal
          clinicId={booking.clinicId}
          clinicName={text.clinicName}
          review={booking.review}
          onClose={() => setReviewOpen(false)}
          onSaved={onReviewSaved}
        />
      )}
    </article>
  );
};

export default BookingCard;

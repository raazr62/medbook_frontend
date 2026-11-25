import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock, FileWarning, Hourglass, MapPin, Package, RotateCcw, Star, type LucideIcon } from "lucide-react";
import { tabOf } from "../../../../components/booking/bookingModel";
import { useBookingText } from "../../../../components/booking/useBookingText";
import Stars from "../../../../components/clinic/Stars";
import { bookingDetailsPath, type Booking } from "../../../../lib/bookingApi";
import ReviewModal from "../ReviewModal";

const InfoItem = ({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) => (
  <div className="min-w-0">
    <div className="flex items-center gap-1.5 mb-1 text-gray-400">
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span className="text-xs">{label}</span>
    </div>
    <p className="text-sm font-medium text-gray-700 break-words">{value}</p>
  </div>
);

const button = "inline-flex items-center gap-1.5 text-xs font-medium rounded-lg px-4 py-2 transition-colors cursor-pointer";
const soft = `${button} bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100`;

const BookingCard = ({ booking, onReviewSaved }: { booking: Booking; onReviewSaved: (message: string) => void }) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  const { t, details, formatMoment } = useBookingText();
  const text = details(booking);
  const tab = tabOf(booking);
  const needsReport = booking.can_add_reports && booking.medical_reports.length === 0;

  return (
    <article className="bg-white rounded-2xl border border-gray-200 px-5 py-5 sm:px-6 hover:shadow-sm transition-shadow">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900 break-words">{text.clinicName}</h2>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ring-1 ${tab.badgeClass}`}>{text.badge}</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{t("account.bookings.bookingId", { id: text.number })}</p>
        </div>
        <span className="text-base font-semibold text-gray-900">{text.amount}</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
        <InfoItem icon={Package} label={t("account.bookings.treatmentType")} value={text.treatmentType} />
        <InfoItem icon={Calendar} label={t("account.bookings.treatmentDates")} value={text.treatmentDates} />
        <InfoItem icon={Clock} label={t("account.bookings.selectedShift")} value={text.selectedShift} />
        <InfoItem icon={MapPin} label={t("account.bookings.location")} value={text.location} />
      </div>

      {tab.id === "cancelled" && (text.cancelled || booking.cancel_reason) && (
        <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs break-words text-rose-800">
          {[text.cancelled, booking.cancel_reason].filter(Boolean).join(": ")}
        </p>
      )}

      <div className="border-t border-gray-100 mt-5 pt-4 flex flex-wrap items-center gap-3">
        {tab.id === "requests" && (
          <p className={`inline-flex items-center gap-1.5 text-xs ${needsReport ? "text-red-700" : "text-amber-700"}`}>
            {needsReport ? <FileWarning className="w-3.5 h-3.5 shrink-0" /> : <Hourglass className="w-3.5 h-3.5 shrink-0" />}
            {!booking.respond_by
              ? t("account.bookings.awaitingClinic")
              : t(needsReport ? "account.bookings.reportBy" : "account.bookings.answerBy", { date: formatMoment(booking.respond_by) })}
          </p>
        )}

        {booking.my_review && tab.id === "completed" && (
          <span className="inline-flex flex-wrap items-center gap-2 text-xs text-gray-500">
            {t("reviews.yours")} <Stars rating={booking.my_review.rating} size={14} />
            {!booking.my_review.is_visible && <span className="text-amber-700">{t("reviews.hidden")}</span>}
          </span>
        )}

        {booking.can_review && (
          <button type="button" onClick={() => setReviewOpen(true)} className={soft}>
            <Star className="w-3.5 h-3.5" /> {booking.my_review ? t("reviews.edit") : t("reviews.leave")}
          </button>
        )}

        {tab.id === "cancelled" && (
          <Link to={booking.clinic ? `/clinic-details/id/${booking.clinic}` : "/see-all-clinic"} className={soft}>
            <RotateCcw className="w-3.5 h-3.5" /> {t("account.bookings.bookAgain")}
          </Link>
        )}

        <Link
          to={bookingDetailsPath(booking.id)}
          aria-label={t("account.bookings.viewOf", { id: text.number })}
          className={`${button} ms-auto bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100`}
        >
          {needsReport ? t("account.bookings.addReport") : t("account.bookings.view")} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </Link>
      </div>

      {reviewOpen && booking.clinic && (
        <ReviewModal
          clinicId={booking.clinic}
          clinicName={text.clinicName}
          review={booking.my_review}
          onClose={() => setReviewOpen(false)}
          onSaved={onReviewSaved}
        />
      )}
    </article>
  );
};

export default BookingCard;

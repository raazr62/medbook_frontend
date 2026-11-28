import { useId } from "react";
import { AlertTriangle, X } from "lucide-react";
import BookingAnswersView, { BookingSection } from "../../../../components/booking/BookingAnswersView";
import { needsIsolation, tabOf } from "../../../../components/booking/bookingModel";
import ReportLinks from "../../../../components/booking/ReportLinks";
import { useBookingText } from "../../../../components/booking/useBookingText";
import Dialog from "../../../../components/common/Dialog";
import type { Booking } from "../../../../lib/bookingApi";

export default function AppointmentDetailsModal({ appointment, onClose }: { appointment: Booking; onClose: () => void }) {
  const { t, money } = useBookingText();
  const id = useId();

  return (
    <Dialog labelledBy={id} onClose={onClose} className="max-w-2xl overflow-hidden">
      <div className="flex max-h-[92vh] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-gray-100 bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 id={id} className="text-lg font-bold break-words text-gray-900">{appointment.patient_detail?.full_name ?? t("clinic.bookings.unknownPatient")}</h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span>{t("account.bookings.bookingId", { id: appointment.formatted_booking_id })}</span>
              <span className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${tabOf(appointment).badgeClass}`}>{t(`clinic.bookings.filters.${appointment.status}`)}</span>
              <span>{t("clinic.bookings.total")}: {money(appointment.total_price)}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("common.close")} className="cursor-pointer rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={20} /></button>
        </header>

        <div className="space-y-5 overflow-y-auto p-5">
          {needsIsolation(appointment) && (
            <p className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-semibold text-amber-900">
              <AlertTriangle size={17} className="shrink-0" /> {t("clinic.bookings.isolationText")}
            </p>
          )}
          <BookingAnswersView answers={appointment}>
            <BookingSection title={t("clinic.bookings.reports")}>
              <ReportLinks reports={appointment.medical_reports} />
            </BookingSection>
          </BookingAnswersView>
        </div>
      </div>
    </Dialog>
  );
}

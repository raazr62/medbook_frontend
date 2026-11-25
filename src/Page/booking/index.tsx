import { useState, type ReactNode } from "react";
import { ArrowLeft, Building2, Check, CheckCircle2, FileWarning, Hourglass, MapPin, Phone, Printer, RotateCcw, XCircle } from "lucide-react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import BookingAnswersView, { BookingSection } from "../../components/booking/BookingAnswersView";
import { tabOf } from "../../components/booking/bookingModel";
import CancelBookingDialog from "../../components/booking/CancelBookingDialog";
import { printBooking } from "../../components/booking/printBooking";
import ReportLinks from "../../components/booking/ReportLinks";
import { useBookingText } from "../../components/booking/useBookingText";
import ClinicNotice from "../../components/clinic/ClinicNotice";
import { Alert, Button } from "../../components/common/ui";
import FilePicker from "../../components/form/FilePicker";
import { isRtl } from "../../i18n";
import { ApiClientError } from "../../lib/apiClient";
import { useAddReports, useBooking, type Booking } from "../../lib/bookingApi";
import { DOCUMENT_RULES } from "../../lib/clinicPortalApi";
import { errorMessage } from "../../lib/errorMessage";
import { useAuthStore } from "../../store/authStore";

const STAGES = ["pending", "confirmed", "completed"] as const;

const TONES = {
  wait: "border-amber-200 bg-amber-50 text-amber-900",
  todo: "border-red-200 bg-red-50 text-red-800",
  good: "border-emerald-200 bg-emerald-50 text-emerald-900",
  off: "border-rose-200 bg-rose-50 text-rose-900",
};

const Notice = ({ tone, icon, title, children }: { tone: keyof typeof TONES; icon: ReactNode; title: string; children?: ReactNode }) => (
  <div role="status" className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${TONES[tone]}`}>
    <span className="mt-0.5 shrink-0">{icon}</span>
    <div className="min-w-0 space-y-1 break-words">
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  </div>
);

function AddReport({ booking }: { booking: Booking }) {
  const { t } = useBookingText();
  const add = useAddReports();
  return (
    <div className="mt-3 space-y-2">
      <FilePicker
        label={add.isPending ? t("booking.uploading") : t("booking.chooseReport")}
        hint={t("upload.documentHint")}
        rules={DOCUMENT_RULES}
        multiple
        disabled={add.isPending}
        onPick={(files) => add.mutate({ id: booking.id, files })}
      />
      {add.isError && <Alert tone="error">{errorMessage(add.error, t("booking.uploadFailed"))}</Alert>}
      {add.isSuccess && <Alert tone="success">{t("booking.reportAdded")}</Alert>}
    </div>
  );
}

/** What happens next, or why it ended. */
function NextStep({ booking }: { booking: Booking }) {
  const { t, formatMoment, details } = useBookingText();
  const until = booking.respond_by ? formatMoment(booking.respond_by) : "";
  if (booking.status === "pending" && booking.medical_reports.length === 0)
    return (
      <Notice tone="todo" icon={<FileWarning size={18} />} title={t("booking.next.reportTitle")}>
        <p>{until ? t("booking.next.reportText", { date: until }) : t("booking.next.reportTextOpen")}</p>
      </Notice>
    );
  if (booking.status === "pending")
    return (
      <Notice tone="wait" icon={<Hourglass size={18} />} title={t("booking.next.waitTitle")}>
        <p>{until ? t("booking.next.waitText", { date: until }) : t("account.bookings.awaitingClinic")}</p>
      </Notice>
    );
  if (booking.status === "confirmed")
    return (
      <Notice tone="good" icon={<CheckCircle2 size={18} />} title={t("booking.next.acceptedTitle")}>
        <p>{t("booking.next.acceptedText")}</p>
      </Notice>
    );
  if (booking.status === "completed")
    return (
      <Notice tone="good" icon={<CheckCircle2 size={18} />} title={t("booking.next.completedTitle")}>
        {booking.can_review && !booking.my_review && (
          <Link to="/user-account?tab=booking" className="font-semibold underline">{t("reviews.leave")}</Link>
        )}
      </Notice>
    );
  return (
    <Notice tone="off" icon={<XCircle size={18} />} title={details(booking).cancelled || t("account.bookings.tabs.cancelled.badge")}>
      {booking.cancel_reason && <p>{booking.cancel_reason}</p>}
    </Notice>
  );
}

function Details({ booking, isNew }: { booking: Booking; isNew: boolean }) {
  const { t, locale, details, formatMoment, treatment } = useBookingText();
  const [isCancelling, setIsCancelling] = useState(false);
  const text = details(booking);
  const stage = STAGES.indexOf(booking.status as (typeof STAGES)[number]);
  const canCancel = booking.allowed_statuses.includes("cancelled");
  const contact = booking.clinic_contact;

  return (
    <div className="mx-auto mt-32 min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/user-account?tab=booking" className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 hover:underline">
        <ArrowLeft size={15} className="rtl:rotate-180" /> {t("nav.myBookings")}
      </Link>

      {isNew && (
        <div className="mt-4 rounded-3xl bg-linear-to-br from-sky-500 to-sky-400 p-6 text-white sm:p-8">
          <p className="flex items-center gap-2 text-xl font-bold"><CheckCircle2 size={24} className="shrink-0" /> {t("booking.sent.title")}</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed">{t("booking.sent.text", { clinic: text.clinicName })}</p>
        </div>
      )}

      <header className="mt-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words text-gray-900">{text.clinicName}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            {t("account.bookings.bookingId", { id: text.number })}
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${tabOf(booking).badgeClass}`}>{text.badge}</span>
          </p>
        </div>
        {(booking.status === "confirmed" || booking.status === "completed") && (
          <Button tone="soft" onClick={() => printBooking(text, t, locale, isRtl(locale) ? "rtl" : "ltr")}>
            <Printer size={15} /> {t("account.bookings.print.button")}
          </Button>
        )}
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <div className="min-w-0 space-y-6">
          {stage >= 0 && (
            <ol className="grid grid-cols-3 gap-2">
              {STAGES.map((name, index) => (
                <li
                  key={name}
                  aria-current={index === stage ? "step" : undefined}
                  className={`flex flex-col gap-1.5 border-t-4 pt-2 text-xs font-semibold ${index <= stage ? "border-sky-500 text-sky-700" : "border-gray-200 text-gray-400"}`}
                >
                  <span className="flex items-center gap-1">
                    {index < stage && <Check size={13} className="shrink-0" />} {t(`booking.stages.${name}`)}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <NextStep booking={booking} />

          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-xs sm:p-6">
            <BookingAnswersView answers={booking} heading="h2">
              <BookingSection title={t("clinic.bookings.reports")} heading="h2">
                <ReportLinks reports={booking.medical_reports} />
                {booking.can_add_reports && <AddReport booking={booking} />}
              </BookingSection>
            </BookingAnswersView>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-32">
          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-gray-900">{t("booking.priceDetails")}</h2>
            <p className="mt-3 flex justify-between gap-3 text-sm text-gray-600">
              <span>{t("booking.sessionCount", { count: booking.schedules.length, treatment: treatment(booking.treatment_type?.treatment_type ?? "") })}</span>
              <span className="font-semibold text-gray-900">{text.amount}</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">{t("booking.payAtClinic")}</p>
          </div>

          <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-gray-900">{t("booking.clinic")}</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-sky-500" /> <span className="min-w-0 break-words">{contact?.address || text.location}</span></li>
              {contact?.phone && (
                <li className="flex items-center gap-2">
                  <Phone size={15} className="shrink-0 text-sky-500" />
                  <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} dir="ltr" className="font-medium text-sky-700 hover:underline">{contact.phone}</a>
                </li>
              )}
              {booking.clinic && (
                <li className="flex items-center gap-2">
                  <Building2 size={15} className="shrink-0 text-sky-500" />
                  <Link to={`/clinic-details/id/${booking.clinic}`} className="font-medium text-sky-700 hover:underline">{t("booking.viewClinic")}</Link>
                </li>
              )}
            </ul>
            {booking.status === "pending" && <p className="mt-3 text-xs text-gray-500">{t("booking.contactLater")}</p>}
          </div>

          {canCancel && (
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-xs">
              {booking.cancel_by && booking.status === "confirmed" && (
                <p className="mb-3 text-xs text-gray-500">{t("booking.cancel.until", { date: formatMoment(booking.cancel_by) })}</p>
              )}
              <Button tone="danger" className="w-full" onClick={() => setIsCancelling(true)}>{t("booking.cancel.patient.confirm")}</Button>
            </div>
          )}
          {!canCancel && booking.status === "confirmed" && (
            <p className="rounded-3xl border border-gray-100 bg-white p-5 text-xs text-gray-500 shadow-xs">{t("booking.cancel.tooLate")}</p>
          )}
          {booking.status === "cancelled" && (
            <Link
              to={booking.clinic ? `/clinic-details/id/${booking.clinic}` : "/see-all-clinic"}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-600"
            >
              <RotateCcw size={15} /> {t("account.bookings.bookAgain")}
            </Link>
          )}
        </aside>
      </div>
      {isCancelling && <CancelBookingDialog booking={booking} by="patient" onClose={() => setIsCancelling(false)} />}
    </div>
  );
}

export default function BookingDetailsPage() {
  const { t } = useBookingText();
  const { id } = useParams();
  const { state } = useLocation();
  const userId = useAuthStore((store) => store.user?.id);
  const bookingId = /^\d+$/.test(id ?? "") ? Number(id) : null;
  const { data: booking, isLoading, error, refetch } = useBooking(bookingId);

  if (bookingId === null || (error instanceof ApiClientError && error.status === 404))
    return <ClinicNotice title={t("booking.notFoundTitle")} text={t("booking.notFoundText")} />;
  if (isLoading)
    return <p role="status" className="mt-38 flex min-h-[60vh] items-center justify-center text-gray-500">{t("common.loading")}</p>;
  if (!booking) return <ClinicNotice title={t("account.bookings.loadFailed")} onRetry={() => refetch()} />;
  // This is the patient's page; the clinic answers in its portal.
  if (booking.user !== userId) return <Navigate to={`/clinic-dashboard?tab=appointments&booking=${booking.id}`} replace />;
  return <Details booking={booking} isNew={Boolean((state as { isNew?: boolean } | null)?.isNew) && booking.status === "pending"} />;
}

import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ClinicNotice from "../../components/clinic/ClinicNotice";
import ProtectedRoute from "../../components/common/ProtectedRoute";
import { bookableTreatments } from "../../lib/clinicDisplay";
import { toSearchDate } from "../../lib/clinicSearch";
import { useBookings } from "../../lib/bookingApi";
import { useOpenShifts } from "../../lib/clinicSlots";
import { useClinicDetails } from "../../lib/useClinicDetails";
import { useSessionCheck } from "../../lib/useSessionCheck";
import BookingForm from "./_components/BookingForm";

/** Only the clinic comes from the link; its name, address and prices come from the API. */
const BookingPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const param = searchParams.get("clinic") ?? "";
  const clinicId = /^\d+$/.test(param) ? param : null;
  const { clinic, isLoading, isError, isUnavailable, refetch } = useClinicDetails(clinicId);
  const session = useSessionCheck();
  // The form starts with the searched date, so it has to be known first whether it is free.
  const slots = useOpenShifts(clinic?.id);
  const bookings = useBookings();
  const date = toSearchDate(searchParams.get("date"));

  if (!clinicId) return <ClinicNotice title={t("booking.chooseClinicTitle")} text={t("booking.chooseClinicText")} />;
  const loading = (
    <p role="status" className="mt-38 flex min-h-[60vh] items-center justify-center text-gray-500">
      {t("common.loading")}
    </p>
  );
  if (isLoading) return loading;
  if (isUnavailable) return <ClinicNotice title={t("clinic.public.unavailableTitle")} text={t("clinic.public.unavailableText")} />;
  if (isError || !clinic) return <ClinicNotice title={t("clinic.loadFailed")} onRetry={() => refetch()} />;
  if (!bookableTreatments(clinic.treatments).length)
    return <ClinicNotice title={t("booking.noTreatmentsTitle")} text={t("booking.noTreatmentsText")} />;

  // Signing in comes before the form, so nobody fills it in for nothing.
  return (
    <ProtectedRoute message={t("booking.signInFirst")}>
      {session.isError ? (
        <ClinicNotice title={t("booking.sessionFailed")} onRetry={() => session.refetch()} />
      ) : session.isSuccess && !slots.isLoading && !bookings.isLoading ? (
        <div className="mt-38">
          {/* A new clinic starts a new form. */}
          <BookingForm key={`${clinic.id}-${date}`} clinic={clinic} date={date} profile={session.data} />
        </div>
      ) : (
        loading
      )}
    </ProtectedRoute>
  );
};

export default BookingPage;

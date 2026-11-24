import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ClinicNotice from "../../components/clinic/ClinicNotice";
import { bookableTreatments } from "../../lib/clinicDisplay";
import { useClinicDetails } from "../../lib/useClinicDetails";
import BookingForm from "./_components/BookingForm";

/** Only the clinic comes from the link; its name, address and prices come from the API. */
const BookingPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const param = searchParams.get("clinic") ?? "";
  const clinicId = /^\d+$/.test(param) ? param : null;
  const { clinic, isLoading, isError, isUnavailable, refetch } = useClinicDetails(clinicId);

  if (!clinicId) return <ClinicNotice title={t("booking.chooseClinicTitle")} text={t("booking.chooseClinicText")} />;
  if (isLoading)
    return (
      <p role="status" className="mt-38 flex min-h-[60vh] items-center justify-center text-gray-500">
        {t("common.loading")}
      </p>
    );
  if (isUnavailable) return <ClinicNotice title={t("clinic.public.unavailableTitle")} text={t("clinic.public.unavailableText")} />;
  if (isError || !clinic) return <ClinicNotice title={t("clinic.loadFailed")} onRetry={() => refetch()} />;
  if (!bookableTreatments(clinic.treatments).length)
    return <ClinicNotice title={t("booking.noTreatmentsTitle")} text={t("booking.noTreatmentsText")} />;

  return (
    <div className="mt-38">
      {/* A new clinic starts a new form. */}
      <BookingForm key={clinic.id} clinic={clinic} />
    </div>
  );
};

export default BookingPage;

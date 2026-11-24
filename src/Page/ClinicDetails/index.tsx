import { useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import ClinicNotice from "../../components/clinic/ClinicNotice"
import { useClinicDetails } from "../../lib/useClinicDetails"
import ClinicDetail from "./_components/ClinicDetails"
import HeroImage from "./_components/HeroImage"

const ClinicDetails = () => {
  const { t } = useTranslation();
  const { id, slug } = useParams();
  const { clinic, isLoading, isUnavailable, refetch } = useClinicDetails(id ?? slug);

  if (isLoading) {
    return (
      <div role="status" className="flex items-center justify-center min-h-[60vh] mt-38 text-lg font-medium text-gray-500">
        {t("common.loading")}
      </div>
    );
  }

  if (isUnavailable) {
    return <ClinicNotice title={t("clinic.public.unavailableTitle")} text={t("clinic.public.unavailableText")} />;
  }

  if (!clinic) {
    return <ClinicNotice title={t("clinic.loadFailed")} onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6 mt-38 px-4">
      <HeroImage images={clinic.images} />
      <ClinicDetail clinic={clinic} />
    </div>
  );
};

export default ClinicDetails;

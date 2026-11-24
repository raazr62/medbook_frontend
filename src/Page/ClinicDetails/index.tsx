import ClinicDetail from "./_components/ClinicDetails"
import HeroImage from "./_components/HeroImage"
import { useQuery } from "@tanstack/react-query"
import { useParams, Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ClinicApiError, getClinicDetails } from "../../lib/clinicApi"

const ClinicDetails = () => {
  const { t } = useTranslation();
  const { id, slug } = useParams();
  const clinicId = id ?? slug ?? "1";
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["clinic-details", clinicId],
    queryFn: () => getClinicDetails(clinicId),
    enabled: Boolean(clinicId),
    retry: (count, failure) => !(failure instanceof ClinicApiError && failure.status === 404) && count < 2,
  });
  // Hidden or removed: not an error the visitor caused.
  const isUnavailable = error instanceof ClinicApiError && error.status === 404;
  const clinic = data?.clinic;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] mt-38 text-lg font-medium text-gray-500">
        Loading clinic details...
      </div>
    );
  }

  if (isError && !clinic) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] mt-38 text-center px-4">
        <h2 className={`text-xl font-bold mb-2 ${isUnavailable ? "text-gray-900" : "text-red-600"}`}>
          {isUnavailable ? t("clinic.public.unavailableTitle") : t("clinic.loadFailed")}
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          {isUnavailable ? t("clinic.public.unavailableText") : error instanceof Error ? error.message : ""}
        </p>
        <Link
          to="/see-all-clinic"
          className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
          style={{ background: "linear-gradient(135deg, #38bdf8, #0ea5e9)" }}
        >
          {t("clinic.public.browse")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-38 px-4">
      <HeroImage images={clinic?.images} />
      <ClinicDetail clinic={clinic} />
    </div>
  );
};

export default ClinicDetails;

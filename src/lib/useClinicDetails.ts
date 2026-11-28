import { useQuery } from "@tanstack/react-query";
import { ClinicApiError, getClinicDetails } from "./clinicApi";

/** A live clinic's public page. `isUnavailable`: hidden or removed, which is not the visitor's mistake. */
export const useClinicDetails = (clinicId?: string | null) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["clinic-details", clinicId],
    queryFn: () => getClinicDetails(clinicId!),
    enabled: Boolean(clinicId),
    retry: (count, failure) => !(failure instanceof ClinicApiError && failure.status === 404) && count < 2,
  });
  return {
    clinic: data?.clinic,
    isLoading,
    isError,
    refetch,
    isUnavailable: error instanceof ClinicApiError && error.status === 404,
  };
};

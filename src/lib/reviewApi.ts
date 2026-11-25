/** Patients' reviews of clinics. Who may review and what is public is decided by the backend. */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { apiDelete, apiGet, apiPutJson, type ApiEnvelope } from "./apiClient";
import type { PageInfo } from "./clinicApi";

export const MAX_REVIEW_LENGTH = 1000; // as in the backend

export type ClinicReview = {
  id: number;
  /** "Maria S."; empty when unknown. */
  author: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type OwnReview = { rating: number; comment: string; is_visible: boolean };

type ReviewPage = {
  reviews: ClinicReview[];
  summary: { average: number | null; count: number };
  pagination: PageInfo;
};

/** A clinic's public reviews, or those of the signed-in owner's clinic. */
export const useReviews = (clinicId: number | "me", page: number) => {
  const accessToken = useAuthStore((state) => (clinicId === "me" ? state.accessToken : null));
  const userId = useAuthStore((state) => (clinicId === "me" ? state.user?.id : null));
  return useQuery({
    queryKey: ["clinic-reviews", clinicId, userId, page],
    queryFn: async () =>
      (await apiGet<ApiEnvelope<ReviewPage>>(`/clinics/${clinicId}/reviews/`, { accessToken, params: { page } })).data,
    placeholderData: keepPreviousData,
  });
};

// Everything that shows a review or a clinic's average.
const SHOWN_IN = [["appointments"], ["clinic-reviews"], ["clinics"], ["clinic-details"]];

/** Saves my review of a clinic; `null` deletes it. */
export const useSaveReview = (clinicId: number) => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  return useMutation({
    mutationFn: async (review: Pick<OwnReview, "rating" | "comment"> | null): Promise<unknown> => {
      const path = `/clinics/${clinicId}/my-review/`;
      return review ? apiPutJson(path, review, { accessToken }) : apiDelete(path, { accessToken });
    },
    onSuccess: () => Promise.all(SHOWN_IN.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
};

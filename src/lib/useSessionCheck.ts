import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { getProfile } from "./authApi";

/**
 * Asks the server whether the saved sign-in still works, once per visit. An
 * ended session signs the user out (main.tsx), so ProtectedRoute takes over.
 */
export const useSessionCheck = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    // Not keyed by the token: refreshing it must not restart an open form.
    queryKey: ["session-check", userId],
    queryFn: () => getProfile(accessToken!),
    enabled: Boolean(accessToken),
    staleTime: Infinity,
    gcTime: 0,
    retry: 1,
  });
};

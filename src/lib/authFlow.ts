import { useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import type { SigninResponse } from "./authApi";

/** Where each role lands after signing in. */
export const homePathForRole = (role?: string) =>
  (role || "").toUpperCase() === "CLINIC_OWNER" ? "/clinic-dashboard" : "/user-account";

/** Only allow same-site relative paths, so `?next=` cannot redirect off-site. */
const safeNext = (next: string | null) =>
  next && next.startsWith("/") && !next.startsWith("//") ? next : null;

/**
 * Store the tokens from a successful sign-in (email, Google or verified signup)
 * and send the user to the right page. One place, so all entry points behave
 * the same.
 */
export const useCompleteAuth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  const setPendingVerificationEmail = useAuthStore((state) => state.setPendingVerificationEmail);

  return useCallback(
    (payload: SigninResponse) => {
      setAuth({
        accessToken: payload.access,
        refreshToken: payload.refresh,
        user: payload.user,
      });
      setPendingVerificationEmail(null);
      navigate(safeNext(searchParams.get("next")) || homePathForRole(payload.user?.role), {
        replace: true,
      });
    },
    [navigate, searchParams, setAuth, setPendingVerificationEmail]
  );
};

import { useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import type { SigninResponse } from "./authApi";

/** Where each role lands after signing in. */
export const homePathForRole = (role?: string) =>
  (role || "").toUpperCase() === "CLINIC_OWNER" ? "/clinic-dashboard" : "/user-account";

/** Only same-site paths, so `?next=` cannot redirect off-site. Browsers read a backslash as a slash. */
const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : null);

const addNext = (path: string, next: string) =>
  `${path}${path.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}`;

/** The sign-in page, returning to `next` afterwards. */
export const signInPath = (next: string) => addNext("/signin", next);

/** For links between the sign-in, sign-up and password pages: keeps `?next=` along the way. */
export const useKeepNext = () => {
  const [searchParams] = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  return (path: string) => (next ? addNext(path, next) : path);
};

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

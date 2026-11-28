import React, { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { googleAuth, type AccountType } from "../../lib/authApi";
import { useCompleteAuth } from "../../lib/authFlow";
import {
  GOOGLE_CLIENT_ID,
  loadGoogleIdentity,
  type GoogleButtonText,
  type GoogleCredentialResponse,
} from "../../lib/googleIdentity";

type Props = {
  /** Role used only if this Google account is new. */
  accountType?: AccountType;
  text?: GoogleButtonText;
};

/**
 * Google's official "Sign in with Google" button. Google returns a signed ID
 * token, which the backend verifies before signing the user in.
 */
const GoogleSignInButton: React.FC<Props> = ({ accountType = "PATIENT", text = "continue_with" }) => {
  const { t, i18n } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const completeAuth = useCompleteAuth();

  const googleMutation = useMutation({
    mutationFn: (idToken: string) => googleAuth(idToken, accountType),
    onSuccess: (response) => completeAuth(response.data),
  });

  // The GIS callback is registered once; keep it pointing at the latest mutation.
  const onCredentialRef = useRef<(r: GoogleCredentialResponse) => void>(() => {});
  const { mutate } = googleMutation;
  useEffect(() => {
    onCredentialRef.current = (response) => {
      if (response.credential) mutate(response.credential);
    };
  }, [mutate]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      console.warn("VITE_GOOGLE_CLIENT_ID is not set; Google sign-in is hidden.");
      return;
    }
    let cancelled = false;
    loadGoogleIdentity(i18n.resolvedLanguage || "en")
      .then((gsi) => {
        const el = containerRef.current;
        if (cancelled || !el) return;
        gsi.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (r) => onCredentialRef.current(r),
          ux_mode: "popup",
          context: text === "signup_with" ? "signup" : "signin",
          cancel_on_tap_outside: true,
        });
        el.innerHTML = "";
        gsi.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text,
          logo_alignment: "center",
          locale: i18n.resolvedLanguage,
          // Google allows 200–400px; match the form width.
          width: Math.max(200, Math.min(400, Math.floor(el.getBoundingClientRect().width))),
        });
      })
      .catch((err: Error) => !cancelled && setLoadError(err.message));
    return () => {
      cancelled = true;
    };
  }, [text, i18n.resolvedLanguage]);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className={`flex min-h-11 w-full justify-center ${googleMutation.isPending ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={googleMutation.isPending}
      />
      {googleMutation.isPending && (
        <p className="mt-2 text-center text-xs text-gray-500">{t("auth.google.signingIn")}</p>
      )}
      {(loadError || googleMutation.isError) && (
        <p className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-center text-sm text-red-600">
          {loadError || (googleMutation.error as Error)?.message || t("auth.google.failed")}
        </p>
      )}
    </div>
  );
};

export default GoogleSignInButton;

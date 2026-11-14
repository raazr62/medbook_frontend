/**
 * Minimal loader for Google Identity Services (the official "Sign in with
 * Google" button). Loaded straight from Google, no npm dependency.
 * Docs: https://developers.google.com/identity/gsi/web/reference/js-reference
 */

export const GOOGLE_CLIENT_ID: string = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? "";

const GSI_SRC = "https://accounts.google.com/gsi/client";

export type GoogleCredentialResponse = { credential?: string; select_by?: string };

export type GoogleButtonText = "signin_with" | "signup_with" | "continue_with";

type GoogleIdApi = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: "popup" | "redirect";
    context?: "signin" | "signup" | "use";
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    use_fedcm_for_button?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon";
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: GoogleButtonText;
      shape?: "rectangular" | "pill" | "circle" | "square";
      logo_alignment?: "left" | "center";
      width?: number;
      locale?: string;
    }
  ) => void;
  cancel: () => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

let loader: Promise<GoogleIdApi> | null = null;

/** Load the GIS script once and resolve with `google.accounts.id`. */
export const loadGoogleIdentity = (): Promise<GoogleIdApi> => {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (loader) return loader;

  loader = new Promise<GoogleIdApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) resolve(window.google.accounts.id);
      else reject(new Error("Google sign-in failed to initialise."));
    };
    script.onerror = () => {
      loader = null; // allow a retry on the next render
      reject(new Error("Could not load Google sign-in. Check your connection."));
    };
    document.head.appendChild(script);
  });
  return loader;
};

const API_BASE_URL = "https://alrahman87.softvencealpha.com/api";

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

type ApiErrorBody = {
  message?: string;
  detail?: string;
  error?: string;
  errors?: Record<string, string[] | string>;
};

export type ContactSubmitPayload = {
  fullName: string;
  email: string;
  queryType: string;
  message: string;
  isAgree: boolean;
};

export type ContactSubmitResponse = {
  id: number;
  full_name: string;
  email: string;
  query_type: string;
  message: string;
  created_at: string;
};

export class ContactApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ContactApiError";
    this.status = status;
  }
}

const parseJson = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

const extractErrorMessage = (body: ApiErrorBody | null) => {
  if (body?.message) return body.message;
  if (body?.detail) return body.detail;
  if (body?.error) return body.error;

  if (body?.errors) {
    const firstError = Object.values(body.errors)[0];
    if (Array.isArray(firstError)) return firstError[0];
    if (typeof firstError === "string") return firstError;
  }

  return "Unable to send your message. Please try again.";
};

export const submitContactMessage = async (payload: ContactSubmitPayload) => {
  const formData = new FormData();

  formData.append("full_name", payload.fullName);
  formData.append("email", payload.email);
  formData.append("query_type", payload.queryType);
  formData.append("message", payload.message);
  formData.append("is_agree", String(payload.isAgree));

  const response = await fetch(`${API_BASE_URL}/contact-submit/`, {
    method: "POST",
    body: formData,
  });

  const body = await parseJson<ApiEnvelope<ContactSubmitResponse> & ApiErrorBody>(
    response
  );

  if (!response.ok || body?.success === false || !body) {
    throw new ContactApiError(extractErrorMessage(body), response.status);
  }

  return body;
};

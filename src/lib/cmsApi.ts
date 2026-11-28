import { apiGet, ApiClientError, type ApiEnvelope } from "./apiClient";

export type FaqItem = {
  id: number;
  question: string;
  answer: string;
};

export type LanguageItem = {
  id: number;
  code: string;
  name: string;
  native_name?: string;
  direction?: "ltr" | "rtl";
  is_default?: boolean;
};

export class CmsApiError extends ApiClientError {
  constructor(message: string, status?: number) {
    super(message, status);
    this.name = "CmsApiError";
  }
}

export const getFaqs = async (): Promise<FaqItem[]> => {
  try {
    const res = await apiGet<ApiEnvelope<FaqItem[]> | FaqItem[]>("/faqs/");
    if (Array.isArray(res)) return res;
    if ("data" in res && Array.isArray(res.data)) return res.data;
    return [];
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new CmsApiError(error.message, error.status);
    }
    throw error;
  }
};

export const getLanguages = async (): Promise<LanguageItem[]> => {
  try {
    const res = await apiGet<ApiEnvelope<LanguageItem[]> | LanguageItem[]>("/languages/");
    if (Array.isArray(res)) return res;
    if ("data" in res && Array.isArray(res.data)) return res.data;
    return [];
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw new CmsApiError(error.message, error.status);
    }
    throw error;
  }
};

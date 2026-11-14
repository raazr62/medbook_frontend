import { useQuery } from "@tanstack/react-query";
import { apiGet, type ApiEnvelope } from "./apiClient";

/** Who a legal document applies to (backend LegalType.Audience). */
export type LegalAudience = "patient" | "clinic" | "general";

export type LegalDocumentSummary = {
  slug: string;
  type: string;
  audience: LegalAudience;
  title: string;
  version: string;
  effective_date: string;
  updated_at: string;
};

export type LegalDocument = LegalDocumentSummary & {
  /** HTML, sanitised by the backend on save. */
  content: string;
};

// Legal text rarely changes; the API also sends Cache-Control: max-age=300.
const STALE_TIME = 5 * 60 * 1000;

export const legalKeys = {
  list: (audience: LegalAudience) => ["legal", "list", audience] as const,
  detail: (slug: string) => ["legal", "detail", slug] as const,
};

export const fetchLegalDocuments = async (audience: LegalAudience) =>
  (await apiGet<ApiEnvelope<LegalDocumentSummary[]>>("/legal/", { params: { audience } })).data;

export const fetchLegalDocument = async (slug: string) =>
  (await apiGet<ApiEnvelope<LegalDocument>>(`/legal/${encodeURIComponent(slug)}/`)).data;

/** Current documents for an audience (titles and slugs only). */
export const useLegalDocuments = (audience: LegalAudience) =>
  useQuery({
    queryKey: legalKeys.list(audience),
    queryFn: () => fetchLegalDocuments(audience),
    staleTime: STALE_TIME,
  });

/** One document with its content; only fetched when `slug` is set. */
export const useLegalDocument = (slug: string | null) =>
  useQuery({
    queryKey: legalKeys.detail(slug ?? ""),
    queryFn: () => fetchLegalDocument(slug as string),
    enabled: !!slug,
    staleTime: STALE_TIME,
  });

/** Which legal documents an account type has to accept. */
export const audienceForAccountType = (accountType: string): LegalAudience =>
  accountType.toUpperCase() === "CLINIC_OWNER" ? "clinic" : "patient";

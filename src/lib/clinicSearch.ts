/** Links that carry a clinic search, and the date the patient searched for. */

import type { TreatmentCode } from "./clinicPortalApi";

export const CLINIC_SORTS = ["rating", "distance", "price"] as const;

export type ClinicSearch = {
  location: string;
  date: string;
  treatment: TreatmentCode | "";
  sort: (typeof CLINIC_SORTS)[number];
  page: number;
};

export type ClinicSearchInput = Partial<ClinicSearch>;

/** The search in a link. Values that make no sense are ignored. */
export const readClinicSearch = (params: URLSearchParams): ClinicSearch => {
  const treatment = params.get("treatment");
  const page = params.get("page") ?? "";
  return {
    location: params.get("location")?.trim() ?? "",
    date: params.get("date")?.trim() ?? "",
    treatment: treatment === "HD" || treatment === "HDF" ? treatment : "",
    sort: CLINIC_SORTS.find((sort) => sort === params.get("sort")) ?? CLINIC_SORTS[0],
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
};

const withParams = (path: string, params: Record<string, string | number | null | undefined>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });
  const text = query.toString();
  return text ? `${path}?${text}` : path;
};

export const clinicSearchPath = ({ location, date, treatment, sort, page }: ClinicSearchInput) =>
  withParams("/see-all-clinic", {
    location: location?.trim(),
    date,
    treatment,
    sort: sort === CLINIC_SORTS[0] ? "" : sort,
    page: page === 1 ? "" : page,
  });

export const clinicDetailsPath = (clinicId: number, date?: string | null) =>
  withParams(`/clinic-details/${clinicId}`, { date });

export const bookingPath = (clinicId: number, date?: string | null) =>
  withParams("/booking-form", { clinic: clinicId, date });

/** The date in a link when it is a real one ("2026-12-07"), else `null`. */
export const toSearchDate = (value: string | null) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : null;
};

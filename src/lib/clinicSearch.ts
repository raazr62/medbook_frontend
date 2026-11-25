/** Links that carry a clinic search, and the date the patient searched for. */

export type ClinicSearchInput = { location?: string; date?: string };

const withParams = (path: string, params: Record<string, string | number | null | undefined>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });
  const text = query.toString();
  return text ? `${path}?${text}` : path;
};

export const clinicSearchPath = ({ location, date }: ClinicSearchInput) =>
  withParams("/see-all-clinic", { location: location?.trim(), date });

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

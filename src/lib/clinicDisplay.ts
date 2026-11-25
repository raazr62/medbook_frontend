/** What a clinic entered, ready to show. Nothing is ever filled in for it. */
import type { ClinicFacility, ClinicImage, ClinicListItem, ClinicTreatment } from "./clinicApi";
import type { Shift, TreatmentCode } from "./clinicPortalApi";
import { toPrice } from "./money";

const TREATMENT_LABELS: Record<TreatmentCode, string> = { HD: "Dialysis HD", HDF: "Dialysis HDF" };

/** HD or HDF, or `null` for the clinic's own services. */
export const treatmentCode = (treatment: ClinicTreatment): TreatmentCode | null => {
  const code = treatment.treatment_code?.trim().toUpperCase();
  if (code === "HD" || code === "HDF") return code;
  const name = treatment.treatment_name ?? "";
  if (/hdf|ha?emodiafiltration/i.test(name)) return "HDF";
  if (/\bhd\b|ha?emodialysis/i.test(name)) return "HD";
  return null;
};

export type BookableTreatment = { code: TreatmentCode; price: number };

/** The dialysis types this clinic offers with a price, one entry per type. */
export const bookableTreatments = (treatments: ClinicTreatment[] = []): BookableTreatment[] => {
  const found = new Map<TreatmentCode, number>();
  [...treatments]
    .sort((a, b) => (a.id ?? 0) - (b.id ?? 0)) // the backend charges the first match
    .forEach((treatment) => {
      const code = treatmentCode(treatment);
      const price = toPrice(treatment.price);
      if (code && price !== null && !found.has(code)) found.set(code, price);
    });
  return (["HD", "HDF"] as const).flatMap((code) => {
    const price = found.get(code);
    return price === undefined ? [] : [{ code, price }];
  });
};

export const facilityNames = (facilities: ClinicFacility[] = []) =>
  facilities.map((facility) => facility.facility_name ?? facility.name ?? facility.title ?? "").filter(Boolean);

export const imageUrls = (images: ClinicImage[] = []) =>
  images.map((image) => image.image_url || image.image).filter(Boolean);

export const placeName = (clinic: { city?: string | null; country?: string | null }) =>
  [clinic.city, clinic.country].filter(Boolean).join(", ");

export type ClinicCardData = {
  id: number;
  name: string;
  image?: string;
  rating: number;
  location: string;
  distance: string;
  badges: string[];
  amenities: string[];
  treatments: { name: string; price: string }[];
  /** Free on the searched date; empty without one. */
  freeShifts: Shift[];
};

export const toClinicCard = (clinic: ClinicListItem): ClinicCardData => {
  const rating = Number(clinic.average_rating ?? clinic.ratings?.[0]?.rating ?? 0);
  return {
    id: clinic.id,
    name: clinic.name,
    image: imageUrls(clinic.images)[0],
    rating: Number.isFinite(rating) ? rating : 0,
    location: placeName(clinic),
    distance: clinic.distance_from_city_center ?? "",
    freeShifts: (clinic.available_shifts ?? []).filter((slot) => !slot.is_full).map((slot) => slot.shift),
    badges: (clinic.insurances ?? []).map((insurance) => insurance.insurance_name),
    amenities: facilityNames(clinic.facilities),
    treatments: (clinic.treatments ?? []).map((treatment) => {
      const code = treatmentCode(treatment);
      const price = toPrice(treatment.price);
      return {
        name: code ? TREATMENT_LABELS[code] : (treatment.treatment_name ?? ""),
        price: price === null ? "" : `$${price.toFixed(2)}`,
      };
    }),
  };
};

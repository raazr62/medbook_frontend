/**
 * Popular dialysis travel destinations.
 * Static for now; replace with an API call when the destinations endpoint exists.
 */
export type Destination = {
  /** ISO 3166 code: the name is shown in the user's language via Intl.DisplayNames. */
  countryCode: string;
  /** English name, used for the clinic search. */
  country: string;
  city: string;
  image: string;
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=640&h=420&fit=crop&q=75&auto=format`;

export const POPULAR_DESTINATIONS: Destination[] = [
  { countryCode: "ES", country: "Spain", city: "Madrid", image: unsplash("1539037116277-4db20889f2d4") },
  { countryCode: "GR", country: "Greece", city: "Santorini", image: unsplash("1533105079780-92b9be482077") },
  { countryCode: "PT", country: "Portugal", city: "Porto", image: unsplash("1555881400-74d7acaacd8b") },
  { countryCode: "IT", country: "Italy", city: "Rome", image: unsplash("1529260830199-42c24126f198") },
  { countryCode: "TR", country: "Turkey", city: "Istanbul", image: unsplash("1524231757912-21f4fe3a7200") },
  { countryCode: "AE", country: "United Arab Emirates", city: "Dubai", image: unsplash("1512453979798-5ea266f8880c") },
];

/** Country name in the given language, e.g. ("ES", "fr") -> "Espagne". */
export const countryName = (destination: Destination, locale: string) => {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(destination.countryCode) ?? destination.country;
  } catch {
    return destination.country;
  }
};

/** Clinic search for a destination (same query the home page search uses). */
export const destinationSearchPath = (destination: Destination) =>
  `/see-all-clinic?location=${encodeURIComponent(destination.country)}`;

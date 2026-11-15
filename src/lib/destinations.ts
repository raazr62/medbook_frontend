/**
 * Popular dialysis travel destinations.
 * Static for now; replace with an API call when the destinations endpoint exists.
 */
export type Destination = {
  country: string;
  city: string;
  image: string;
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=640&h=420&fit=crop&q=75&auto=format`;

export const POPULAR_DESTINATIONS: Destination[] = [
  { country: "Spain", city: "Madrid", image: unsplash("1539037116277-4db20889f2d4") },
  { country: "Greece", city: "Santorini", image: unsplash("1533105079780-92b9be482077") },
  { country: "Portugal", city: "Porto", image: unsplash("1555881400-74d7acaacd8b") },
  { country: "Italy", city: "Rome", image: unsplash("1529260830199-42c24126f198") },
  { country: "Turkey", city: "Istanbul", image: unsplash("1524231757912-21f4fe3a7200") },
  { country: "United Arab Emirates", city: "Dubai", image: unsplash("1512453979798-5ea266f8880c") },
];

/** Clinic search for a destination (same query the home page search uses). */
export const destinationSearchPath = (destination: Destination) =>
  `/see-all-clinic?location=${encodeURIComponent(destination.country)}`;

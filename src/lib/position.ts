import type { Position } from "../components/map/MapView";

type Coordinate = string | number | null | undefined;

const inRange = (value: Coordinate, limit: number) => {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
};

/** A usable position, or `null` when either coordinate is missing or impossible. */
export const toPosition = (latitude: Coordinate, longitude: Coordinate): Position | null => {
  const lat = inRange(latitude, 90);
  const lng = inRange(longitude, 180);
  return lat === null || lng === null ? null : { lat, lng };
};

/** Six decimals, as the API stores them. */
export const toCoordinate = (value: number) => value.toFixed(6);

export const directionsUrl = ({ lat, lng }: Position) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

/** A named place on Google Maps. */
export const placeUrl = (name: string, { latitude, longitude }: { latitude: string; longitude: string }) =>
  `https://www.google.com/maps/search/${encodeURIComponent(name)}/@${latitude},${longitude},17z`;

/** Everything of one kind around a position on Google Maps. */
export const nearbySearchUrl = (what: string, { lat, lng }: Position) =>
  `https://www.google.com/maps/search/${encodeURIComponent(what)}/@${lat},${lng},15z`;

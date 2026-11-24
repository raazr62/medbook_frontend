import MapView from "../../../components/map/MapView";

// Module level: a stable object, so the map is not moved on every render.
const OFFICE = { lat: 25.2048, lng: 55.2708, zoom: 13 };
const POPUP = ["Level 5, 221 Business Tower", "Sheikh Zayed Road, Dubai, UAE"];

export default function ContactMap() {
  return <MapView pin={OFFICE} view={OFFICE} popup={POPUP} label="Our office" className="h-full min-h-[460px]" />;
}

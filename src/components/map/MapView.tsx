import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";

export type Position = { lat: number; lng: number };

type Props = {
  /** Where the pin stands; `null` shows the map without a pin. */
  pin: Position | null;
  /** What to look at. A new object moves the map there. */
  view: Position & { zoom: number };
  /** Lines of the pin's popup: the first one is bold. Shown as plain text. */
  popup?: string[];
  /** Makes the map editable: called when the user clicks the map or drags the pin. */
  onPick?: (position: Position) => void;
  label?: string;
  className?: string;
};

type Loaded = { L: typeof import("leaflet"); map: LeafletMap };

const PIN_HTML =
  '<div style="width:36px;height:36px;box-sizing:border-box;background:linear-gradient(135deg,#38bdf8,#0ea5e9);' +
  "border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;" +
  'box-shadow:0 4px 14px rgba(14,165,233,.5)"></div>';

/** Built from text nodes, so a clinic's name can never run as HTML. */
const popupContent = (lines: string[]) => {
  const box = document.createElement("div");
  lines.filter(Boolean).forEach((line, index) => {
    const row = document.createElement("p");
    row.textContent = line;
    row.style.cssText = index ? "margin:2px 0 0;font-size:12px;color:#64748b" : "margin:0;font-weight:700;color:#0284c7";
    box.append(row);
  });
  return box;
};

/** OpenStreetMap with one optional pin. Leaflet is only loaded when a map is shown. */
export default function MapView({ pin, view, popup, onPick, label, className = "" }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<Marker | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const editable = Boolean(onPick);

  // The newest callback and view, without rebuilding the map when they change.
  const latest = useRef({ onPick, view });
  useEffect(() => {
    latest.current = { onPick, view };
  });

  useEffect(() => {
    let map: LeafletMap | null = null;
    let cancelled = false;
    import("leaflet").then((module) => {
      const L = module.default ?? module;
      if (cancelled || !boxRef.current) return;
      const { lat, lng, zoom } = latest.current.view;
      map = L.map(boxRef.current, { center: [lat, lng], zoom, scrollWheelZoom: false });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      map.on("click", (event) => {
        const { lat, lng } = event.latlng.wrap();
        latest.current.onPick?.({ lat, lng });
      });
      setLoaded({ L, map });
    });
    return () => {
      cancelled = true;
      markerRef.current = null;
      map?.remove();
      setLoaded(null);
    };
  }, []);

  useEffect(() => {
    loaded?.map.setView([view.lat, view.lng], view.zoom);
  }, [loaded, view]);

  const lat = pin?.lat;
  const lng = pin?.lng;
  const text = popup?.join("\n") ?? "";

  useEffect(() => {
    if (!loaded) return;
    if (lat === undefined || lng === undefined) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      const { L, map } = loaded;
      const icon = L.divIcon({ className: "", html: PIN_HTML, iconSize: [36, 36], iconAnchor: [18, 42], popupAnchor: [0, -40] });
      const marker = L.marker([lat, lng], { icon, draggable: editable, alt: label }).addTo(map);
      marker.on("dragend", () => {
        const { lat, lng } = marker.getLatLng().wrap();
        latest.current.onPick?.({ lat, lng });
      });
      markerRef.current = marker;
    }
    markerRef.current.setLatLng([lat, lng]);
    markerRef.current.unbindPopup();
    if (text) markerRef.current.bindPopup(popupContent(text.split("\n")));
  }, [loaded, lat, lng, text, editable, label]);

  return (
    // `isolate` keeps Leaflet's own z-indexes below menus and dialogs.
    <div
      ref={boxRef}
      role="application"
      aria-label={label}
      dir="ltr"
      className={`isolate z-0 w-full overflow-hidden rounded-2xl border border-gray-100 bg-sky-50 ${editable ? "!cursor-crosshair" : ""} ${className}`}
    />
  );
}

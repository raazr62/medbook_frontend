import { useTranslation } from "react-i18next";
import MapView from "../../../components/map/MapView";

// Module level: a stable object, so the map is not moved on every render.
const OFFICE = { lat: 25.2048, lng: 55.2708, zoom: 13 };

export default function ContactMap() {
  const { t } = useTranslation();
  return <MapView pin={OFFICE} view={OFFICE} label={t("contact.office")} className="h-full min-h-[460px]" />;
}

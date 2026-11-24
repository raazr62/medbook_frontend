import { useMemo } from "react";
import { MapPin, Navigation } from "lucide-react";
import { useTranslation } from "react-i18next";
import MapView from "../../../components/map/MapView";
import { directionsUrl, toPosition } from "../../../lib/position";

type Props = {
  latitude?: string | null;
  longitude?: string | null;
  name?: string;
  address: string;
};

/** Where the clinic is. Without a pin only the address is shown, never a guessed place. */
export default function ClinicMap({ latitude, longitude, name = "", address }: Props) {
  const { t } = useTranslation();
  const position = useMemo(() => toPosition(latitude, longitude), [latitude, longitude]);
  const view = useMemo(() => position && { ...position, zoom: 15 }, [position]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {address && (
          <p className="flex min-w-0 items-start gap-2 text-sm text-gray-600">
            <MapPin size={16} className="mt-0.5 shrink-0 text-sky-500" />
            <span className="min-w-0 break-words">{address}</span>
          </p>
        )}
        {position && (
          <a
            href={directionsUrl(position)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline"
          >
            <Navigation size={15} /> {t("clinic.public.directions")}
          </a>
        )}
      </div>
      {position && view ? (
        <MapView pin={position} view={view} popup={[name, address]} label={t("clinic.public.mapLabel", { name })} className="h-86" />
      ) : (
        <p className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
          {t("clinic.public.noMap")}
        </p>
      )}
    </div>
  );
}

import { useState } from "react";
import { Crosshair, MapPin, Search, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { inputClassName } from "../../../../components/form/inputClassName";
import MapView, { type Position } from "../../../../components/map/MapView";
import { searchPlaces, type Place } from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { toPosition } from "../../../../lib/position";
import { useAuthStore } from "../../../../store/authStore";
import { useMutation } from "@tanstack/react-query";
import { Alert, Button } from "../../../../components/common/ui";

type Props = {
  position: Position | null;
  /** Suggested search text: the address the owner typed. */
  address: string;
  onChange: (position: Position | null) => void;
};

const WORLD = { lat: 20, lng: 20, zoom: 2 };
const STREET_ZOOM = 16;

/** Find the clinic by address or current position, then fine-tune the pin on the map. */
export default function LocationPicker({ position, address, onChange }: Props) {
  const { t } = useTranslation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [view, setView] = useState(() => (position ? { ...position, zoom: STREET_ZOOM } : WORLD));
  const [typed, setTyped] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState("");
  const search = useMutation({ mutationFn: (text: string) => searchPlaces(text, accessToken) });

  const text = typed ?? address;
  const places = search.data?.data.results;

  const moveTo = (next: Position) => {
    onChange(next);
    setView({ ...next, zoom: STREET_ZOOM });
  };

  const find = () => {
    setProblem("");
    if (text.trim().length < 3) return setProblem(t("clinic.location.searchShort"));
    search.mutate(text.trim().slice(0, 200), {
      onSuccess: ({ data }) => {
        if (data.results.length === 1) choose(data.results[0]);
      },
    });
  };

  const choose = (place: Place) => {
    const found = toPosition(place.latitude, place.longitude);
    if (found) moveTo(found);
    search.reset();
  };

  const locate = () => {
    setProblem("");
    if (!navigator.geolocation) return setProblem(t("clinic.location.locateFailed"));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        moveTo({ lat: coords.latitude, lng: coords.longitude });
      },
      (error) => {
        setLocating(false);
        setProblem(t(error.code === error.PERMISSION_DENIED ? "clinic.location.locateDenied" : "clinic.location.locateFailed"));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={text}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault(); // search instead of saving the form
            find();
          }}
          maxLength={200}
          placeholder={t("clinic.location.searchPlaceholder")}
          aria-label={t("clinic.location.searchLabel")}
          className={inputClassName(false, "min-w-0 flex-1")}
        />
        <Button onClick={find} disabled={search.isPending} className="shrink-0">
          <Search size={15} /> {search.isPending ? t("clinic.location.searching") : t("clinic.location.search")}
        </Button>
        <Button tone="soft" onClick={locate} disabled={locating} className="shrink-0">
          <Crosshair size={15} /> {locating ? t("clinic.location.locating") : t("clinic.location.locate")}
        </Button>
      </div>

      {problem && <Alert tone="error">{problem}</Alert>}
      {search.isError && <Alert tone="error">{errorMessage(search.error, t("clinic.location.searchFailed"))}</Alert>}
      {places?.length === 0 && <p role="status" className="text-sm text-gray-600">{t("clinic.location.notFound")}</p>}
      {Boolean(places?.length) && (
        <ul aria-label={t("clinic.location.results")} className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200">
          {places?.map((place) => (
            <li key={`${place.latitude},${place.longitude},${place.label}`}>
              <button
                type="button"
                onClick={() => choose(place)}
                className="flex w-full cursor-pointer items-start gap-2.5 bg-white px-4 py-3 text-start text-sm text-gray-700 hover:bg-sky-50"
              >
                <MapPin size={16} className="mt-0.5 shrink-0 text-sky-500" />
                <span className="min-w-0 break-words">{place.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <MapView pin={position} view={view} onPick={onChange} label={t("clinic.location.mapLabel")} className="h-72 sm:h-96" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-500 sm:text-sm">
          {position ? t("clinic.location.hintMove") : t("clinic.location.hintEmpty")}
        </p>
        {position && (
          <Button tone="danger" className="!px-3 !py-2 text-xs" onClick={() => onChange(null)}>
            <Trash2 size={14} /> {t("clinic.location.remove")}
          </Button>
        )}
      </div>
    </div>
  );
}

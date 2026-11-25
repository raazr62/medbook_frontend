import { Building2, CalendarDays, Wallet } from "lucide-react";
import { useBookingText } from "../../../components/booking/useBookingText";
import type { ClinicDetailsItem } from "../../../lib/clinicApi";
import { imageUrls, placeName } from "../../../lib/clinicDisplay";
import type { ChosenDate } from "./bookingModel";

type Props = {
  clinic: ClinicDetailsItem;
  sessions: ChosenDate[];
  /** Price of the chosen treatment; `null` until one is chosen. */
  price: number | null;
};

/** The clinic, the days and the price, next to every step. */
export default function BookingSummary({ clinic, sessions, price }: Props) {
  const { t, dates, money } = useBookingText();
  const [photo] = imageUrls(clinic.images);
  const address = clinic.address || placeName(clinic);

  return (
    <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:sticky lg:top-32">
      <div className="flex items-start gap-3">
        {photo ? (
          <img src={photo} alt={clinic.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-300">
            <Building2 size={28} aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-sm font-bold break-words text-gray-800">{clinic.name}</h2>
          {address && <p className="mt-1 text-xs leading-relaxed break-words text-gray-500">{address}</p>}
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-gray-100 pt-4 text-sm text-gray-600">
        <p className="font-semibold text-gray-700">{t("booking.priceDetails")}</p>
        {sessions.length > 0 && (
          <p className="flex items-center gap-2">
            <CalendarDays size={15} className="shrink-0 text-sky-500" /> {dates(sessions.map(({ date }) => date))}
          </p>
        )}
        {price === null ? (
          <p className="text-gray-500">{t("booking.choosePrice")}</p>
        ) : (
          <p className="flex items-center justify-between gap-3">
            <span>{t("booking.priceLine", { count: sessions.length, price: money(price) })}</span>
            <span className="font-semibold text-gray-800">{money(price * sessions.length)}</span>
          </p>
        )}
        <p className="flex items-start gap-2 text-xs leading-relaxed text-gray-500">
          <Wallet size={14} className="mt-0.5 shrink-0 text-sky-500" /> {t("booking.payAtClinic")}
        </p>
      </div>
    </aside>
  );
}

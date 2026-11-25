import { Building2, CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { checkoutAppointment, type AppointmentResponseData, type ClinicDetailsItem } from "../../../lib/clinicApi";
import { imageUrls, placeName } from "../../../lib/clinicDisplay";
import { errorMessage } from "../../../lib/errorMessage";
import { formatMoney } from "../../../lib/money";
import { useAuthStore } from "../../../store/authStore";

type Props = {
  clinic: ClinicDetailsItem;
  count: number;
  /** Price of the chosen treatment; `null` until one is chosen. */
  price: number | null;
  isSubmitting: boolean;
  /** The clinic cannot treat this patient. */
  isRefused: boolean;
  error: string;
  booking?: AppointmentResponseData;
};

/** The clinic, the price and the confirm button. */
export default function BookingSummary({ clinic, count, price, isSubmitting, isRefused, error, booking }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const accessToken = useAuthStore((state) => state.accessToken);
  const [photo] = imageUrls(clinic.images);
  const address = clinic.address || placeName(clinic);
  const reference = booking?.appointment_id || booking?.id;

  const pay = useMutation({
    mutationFn: () =>
      checkoutAppointment(
        {
          appointment_id: reference!,
          success_url: `${window.location.origin}/billing/success`,
          cancel_url: `${window.location.origin}/billing/cancel`,
        },
        accessToken
      ),
    onSuccess: ({ data }) => {
      if (data?.url) window.location.href = data.url;
    },
  });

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

      <div className="mt-4 border-t border-gray-100 pt-4">
        <p className="mb-3 text-sm font-semibold text-gray-700">{t("booking.priceDetails")}</p>
        {price === null ? (
          <p className="mb-4 text-sm text-gray-500">{t("booking.choosePrice")}</p>
        ) : (
          <div className="mb-4 flex items-center justify-between gap-3 text-sm text-gray-600">
            <span>{t("booking.priceLine", { count, price: formatMoney(price, locale) })}</span>
            <span className="font-semibold text-gray-800">{formatMoney(price * count, locale)}</span>
          </div>
        )}
        {booking ? (
          <div className="space-y-3">
            <p role="status" className="text-sm font-medium break-words text-emerald-700">
              {t("booking.success", { reference })}
            </p>
            <button
              type="button"
              onClick={() => pay.mutate()}
              disabled={pay.isPending}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <CreditCard size={16} /> {pay.isPending ? t("booking.connecting") : t("booking.pay")}
            </button>
            {pay.isError && <p role="alert" className="text-xs text-red-500">{errorMessage(pay.error, t("booking.payFailed"))}</p>}
          </div>
        ) : (
          <>
            <button
              type="submit"
              disabled={isSubmitting || isRefused}
              className="w-full cursor-pointer rounded-xl bg-linear-to-br from-sky-400 to-sky-500 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {isSubmitting ? t("booking.confirming") : t("booking.confirm")}
            </button>
            {isRefused && <p className="mt-3 text-xs text-red-500">{t("booking.refused")}</p>}
            {error && <p role="alert" className="mt-3 text-xs text-red-500">{error}</p>}
          </>
        )}
      </div>
    </aside>
  );
}

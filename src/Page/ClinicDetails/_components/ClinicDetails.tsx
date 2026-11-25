import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import BookingPanel from "./BookingPanel";
import ClinicMap from "./ClinicMap";
import NearbyPlaces from "./NearbyPlaces";
import ClinicCalendar from "../../../components/calendar/ClinicCalendar";
import FacilityIcon from "../../../components/clinic/FacilityIcon";
import ReviewList from "../../../components/clinic/ReviewList";
import Score from "../../../components/clinic/Score";
import type { ClinicDetailsItem, ClinicPaymentMethod } from "../../../lib/clinicApi";
import { facilityNames, placeName } from "../../../lib/clinicDisplay";
import { clinicListLabel } from "../../../lib/clinicListLabel";
import ShiftTimes from "../../../components/calendar/ShiftTimes";
import { toSearchDate } from "../../../lib/clinicSearch";
import { useOpenShifts } from "../../../lib/clinicSlots";

const DEFAULT_PAYMENTS = ["Cash", "Bank Transfers", "Credit Cards"];

const getPaymentMethodName = (method: ClinicPaymentMethod) =>
  method.payment_method_name ?? method.name ?? method.payment_method ?? method.title ?? "";

// ── Icons ──────────────────────────────────────────────
function ShareIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
    </svg>
  );
}

function LocationPinIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-green-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

function BankIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );
}

// ── Main Page ───────────────────────────────────────────
export default function ClinicDetail({ clinic }: { clinic: ClinicDetailsItem }) {
  const { t } = useTranslation();
  const slots = useOpenShifts(clinic.id);
  const [searchParams] = useSearchParams();
  const date = toSearchDate(searchParams.get("date"));
  // Only what the clinic entered: an empty section is hidden, never filled with examples.
  const address = clinic.address || placeName(clinic);
  const description = clinic.description?.trim();
  const acceptedPatients = clinic.accepted_infectious ?? [];
  const facilities = facilityNames(clinic.facilities);

  const rawPaymentMethods =
    clinic.payment_methods?.map(getPaymentMethodName).filter(Boolean) ?? [];
  const paymentMethods =
    rawPaymentMethods.length > 0 ? rawPaymentMethods : DEFAULT_PAYMENTS;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] gap-10">

          {/* ── LEFT COLUMN ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-6">

            {/* Header */}
            <div>
              <div className="flex items-start justify-between mb-1">
                <h1 className="text-2xl font-bold text-gray-900">{clinic.name}</h1>
                <button className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors shrink-0 ms-4">
                  <ShareIcon />
                  {t("clinic.public.share")}
                </button>
              </div>
              {address && (
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <LocationPinIcon />
                  <span>{address}</span>
                </div>
              )}
              <a href="#reviews" className="mt-2 inline-block rounded-lg hover:opacity-80">
                <Score average={clinic.average_rating} count={clinic.review_count} className="items-center" />
              </a>
            </div>

            <hr className="border-gray-100" />

            {/* Expert Care */}
            {acceptedPatients.length > 0 && (
              <div>
                <h2 className="text-base font-semibold text-gray-800 mb-3">{t("clinic.public.expertCare")}</h2>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-500 font-medium">{t("clinic.public.accepting")}</span>
                  {acceptedPatients.map((tag, index) => (
                    <div key={`${tag}-${index}`} className="flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">
                      <CheckCircleIcon />
                      <span className="text-xs text-gray-600">{tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* About */}
            {description && (
              <div>
                <h2 className="text-base font-semibold text-gray-800 mb-2">{t("clinic.public.about")}</h2>
                <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-line">{description}</p>
              </div>
            )}

            {/* What this clinic offers */}
            {facilities.length > 0 && (
              <div>
                <h2 className="text-base font-semibold text-gray-800 mb-3">{t("clinic.public.offers")}</h2>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {facilities.map((label, index) => (
                    <div key={`${label}-${index}`} className="flex items-center gap-1.5">
                      <FacilityIcon label={label} />
                      <span className="text-sm text-gray-500">{clinicListLabel(label, t)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(acceptedPatients.length > 0 || description || facilities.length > 0) && <hr className="border-gray-100" />}

            {/* Available Treatment Days */}
            <div>
              <h2 className="text-xl font-medium text-gray-800 mb-4">{t("clinic.public.days")}</h2>
              <ClinicCalendar
                slots={slots}
                startAt={date}
                selected={date && slots.shiftsOn(date).length ? new Set([date]) : undefined}
              />
              <ShiftTimes times={slots.times} />
            </div>

            <hr className="border-gray-100" />

            {/* Accepted payment method */}
            <div>
              <h2 className="text-base font-semibold text-gray-800 mb-3">{t("clinic.public.paymentMethods")}</h2>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {paymentMethods.map((label, index) => (
                  <div key={`${label}-${index}`} className="flex items-center gap-1.5">
                    {label === "Cash" ? <CashIcon /> : label === "Bank Transfers" ? <BankIcon /> : <CardIcon />}
                    <span className="text-sm text-gray-500">{clinicListLabel(label, t)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="text-base font-semibold text-gray-800 mb-3">{t("clinic.public.location")}</h2>
              <ClinicMap
                latitude={clinic.latitude}
                longitude={clinic.longitude}
                name={clinic.name}
                address={address}
              />
            </div>

            <section id="reviews" className="scroll-mt-32 border-t border-gray-100 pt-8">
              <h2 className="mb-4 text-base font-semibold text-gray-800">{t("reviews.title")}</h2>
              <ReviewList key={clinic.id} clinicId={clinic.id} />
            </section>

            <NearbyPlaces clinic={clinic} />

          </div>

          {/* ── RIGHT STICKY COLUMN ── */}
          <div className="">
  <BookingPanel clinic={clinic} />
</div>

        </div>
      </div>
    </div>
  );
}

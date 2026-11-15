import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAppointments, submitClinicRating } from "../../../lib/clinicApi";
import { useAuthStore } from "../../../store/authStore";
import BookingCard from "./bookings/BookingCard";
import BookingEmptyState from "./bookings/BookingEmptyState";
import BookingTabs from "./bookings/BookingTabs";
import PopularDestinations from "./bookings/PopularDestinations";
import {
  BOOKING_TABS,
  defaultTab,
  mapAppointmentToBooking,
  type BookingTabId,
} from "./bookings/bookingModel";
import { useBookingText } from "./bookings/useBookingText";

const BookingListSkeleton = ({ label }: { label: string }) => (
  <div className="flex flex-col gap-4" aria-busy="true" aria-label={label}>
    {[0, 1].map((i) => (
      <div key={i} className="h-44 rounded-2xl border border-gray-100 bg-gray-50 animate-pulse" />
    ))}
  </div>
);

const BookingHistory = () => {
  const { t, tabLabel } = useBookingText();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [selectedTab, setSelectedTab] = useState<BookingTabId | null>(null);
  const [reviewAlert, setReviewAlert] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["appointments", accessToken],
    queryFn: () => getAppointments(accessToken),
  });

  const bookings = useMemo(() => (data?.data ?? []).map(mapAppointmentToBooking), [data]);

  const counts = useMemo(() => {
    const result = Object.fromEntries(BOOKING_TABS.map((tab) => [tab.id, 0])) as Record<BookingTabId, number>;
    bookings.forEach((booking) => (result[booking.tab] += 1));
    return result;
  }, [bookings]);

  // Until the patient picks a tab, open the most relevant one.
  const activeTab = selectedTab ?? defaultTab(counts);
  const visibleBookings = bookings.filter((booking) => booking.tab === activeTab);

  const showAlert = (message: string) => {
    setReviewAlert(message);
    setTimeout(() => setReviewAlert(null), 4000);
  };

  const handleReviewSubmit = async (clinicId: number, rating: number) => {
    try {
      await submitClinicRating(clinicId, rating, accessToken);
      showAlert(t("account.bookings.reviewThanks"));
    } catch {
      showAlert(t("account.bookings.reviewFailed"));
    }
  };

  return (
    <section>
      <header className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">{t("account.bookings.title")}</h2>
        <p className="text-sm text-gray-500 mt-1">{t("account.bookings.subtitle")}</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
        <BookingTabs active={activeTab} counts={counts} onChange={setSelectedTab} />

        <div className="flex-1 min-w-0 flex flex-col gap-8" role="tabpanel" aria-label={tabLabel(activeTab)}>
          {reviewAlert && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              {reviewAlert}
            </div>
          )}

          {isLoading ? (
            <BookingListSkeleton label={t("account.bookings.loading")} />
          ) : isError ? (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error instanceof Error ? error.message : t("account.bookings.loadFailed")}
            </div>
          ) : visibleBookings.length > 0 ? (
            <div className="flex flex-col gap-4">
              {visibleBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} onReviewSubmit={handleReviewSubmit} />
              ))}
            </div>
          ) : (
            <BookingEmptyState tab={activeTab} />
          )}

          <PopularDestinations />
        </div>
      </div>
    </section>
  );
};

export default BookingHistory;

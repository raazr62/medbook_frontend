import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { tabById, type BookingTabId } from "../../../../components/booking/bookingModel";
import { useBookingText } from "../../../../components/booking/useBookingText";

const BookingEmptyState = ({ tab }: { tab: BookingTabId }) => {
  const { t, tabEmpty } = useBookingText();
  const { icon: Icon } = tabById(tab);
  const empty = tabEmpty(tab);
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 pb-8 border-b border-gray-200">
      <div className="w-12 h-12 shrink-0 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center">
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <h2 className="text-lg font-semibold text-gray-900">{empty.title}</h2>
        <p className="text-sm text-gray-500 mt-1">{empty.text}</p>
      </div>
      <Link
        to="/see-all-clinic"
        className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
      >
        <Search className="w-4 h-4" /> {t("account.bookings.findClinic")}
      </Link>
    </div>
  );
};

export default BookingEmptyState;

import { BOOKING_TABS, type BookingTabId } from "../../../../components/booking/bookingModel";
import { useBookingText } from "../../../../components/booking/useBookingText";

type Props = {
  active: BookingTabId;
  counts: Record<BookingTabId, number>;
  onChange: (id: BookingTabId) => void;
};

/** Vertical side menu on large screens, a scrollable row of pills on small ones. */
const BookingTabs = ({ active, counts, onChange }: Props) => {
  const { t, tabLabel } = useBookingText();
  return (
  <nav aria-label={t("account.bookings.categories")} className="lg:w-64 shrink-0">
    <ul
      role="tablist"
      aria-orientation="vertical"
      className="flex lg:flex-col gap-2 lg:gap-0 overflow-x-auto lg:overflow-visible -mx-1 px-1 pb-1 lg:pb-0 lg:mx-0 lg:px-0 lg:py-3 lg:rounded-2xl lg:bg-gray-50 lg:border lg:border-gray-100 [scrollbar-width:none]"
    >
      {BOOKING_TABS.map(({ id, icon: Icon }) => {
        const isActive = id === active;
        return (
          <li key={id} className="shrink-0">
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(id)}
              className={`group w-full flex items-center gap-2.5 text-start text-sm transition-colors cursor-pointer
                rounded-full lg:rounded-none px-4 py-2 lg:px-6 lg:py-3.5 border lg:border-0 lg:border-s-[3px]
                ${
                  isActive
                    ? "bg-sky-50 border-sky-200 text-sky-700 font-semibold lg:bg-white lg:border-sky-500"
                    : "bg-white border-gray-200 text-gray-600 font-medium hover:text-gray-900 lg:bg-transparent lg:border-transparent lg:hover:bg-white/70"
                }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-sky-500" : "text-gray-400 group-hover:text-gray-500"}`} />
              <span className="whitespace-nowrap lg:flex-1">{tabLabel(id)}</span>
              {counts[id] > 0 && (
                <span
                  className={`min-w-5 h-5 px-1.5 inline-flex items-center justify-center rounded-full text-[11px] font-semibold ${
                    isActive ? "bg-sky-500 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {counts[id]}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
  );
};

export default BookingTabs;

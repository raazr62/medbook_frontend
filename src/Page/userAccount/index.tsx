import { CalendarDays, Settings, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import MyProfile from "./_components/MyProfile";
import BookingHistory from "./_components/BookingHistory";
import Setting from "./_components/Setting";
import ClinicOwnerPortal from "./ClinicOwnerPortal";

// The tab's name is the heading of its content, so the content does not repeat it.
const TABS = [
  { id: "booking", icon: CalendarDays, Content: BookingHistory },
  { id: "profile", icon: UserRound, Content: MyProfile },
  { id: "setting", icon: Settings, Content: Setting },
] as const;

const UserAccount = () => {
  const { t } = useTranslation();
  const role = useAuthStore((state) => state.user?.role);
  // In the link, so the menu can open the bookings and a reload stays on the tab.
  const [searchParams, setSearchParams] = useSearchParams();
  const active = TABS.find(({ id }) => id === searchParams.get("tab"));
  const page = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-32 min-h-screen";

  if (role === "CLINIC_OWNER") {
    return (
      <div className={page}>
        <ClinicOwnerPortal />
      </div>
    );
  }
  if (!active) return <Navigate to={`?tab=${TABS[0].id}`} replace />;

  return (
    <div className={page}>
      <h1 className="text-2xl font-semibold text-sky-400">{t("account.title")}</h1>
      <p className="mt-1 text-sm text-gray-500">{t("account.subtitle")}</p>

      <nav aria-label={t("account.title")} className="my-6 flex overflow-x-auto border-b border-gray-200 [scrollbar-width:none]">
        {TABS.map(({ id, icon: Icon }) => {
          const isActive = id === active.id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? "page" : undefined}
              onClick={() => setSearchParams({ tab: id }, { replace: true })}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm transition-colors sm:px-5 ${
                isActive ? "border-sky-400 font-medium text-sky-500" : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <Icon size={16} className="shrink-0" /> {t(`account.tabs.${id}`)}
            </button>
          );
        })}
      </nav>

      <active.Content />
    </div>
  );
};

export default UserAccount;

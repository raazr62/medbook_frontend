import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CalendarCheck, Clock, FileText, Images, LayoutDashboard, MapPin, Settings, Star, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import ReviewList from "../../components/clinic/ReviewList";
import { getAppointments, updateAppointmentStatus, type AppointmentStatus } from "../../lib/clinicApi";
import { myClinicKey, useMyClinic, type MyClinic } from "../../lib/clinicPortalApi";
import { errorMessage } from "../../lib/errorMessage";
import { useAuthStore } from "../../store/authStore";
import ClinicAppointments from "./_components/clinic/ClinicAppointments";
import ClinicAvailability from "./_components/clinic/ClinicAvailability";
import ClinicDocuments from "./_components/clinic/ClinicDocuments";
import ClinicLocation from "./_components/clinic/ClinicLocation";
import ClinicOverview from "./_components/clinic/ClinicOverview";
import ClinicPhotos from "./_components/clinic/ClinicPhotos";
import ClinicProfileForm from "./_components/clinic/ClinicProfileForm";
import ClinicServices from "./_components/clinic/ClinicServices";
import LiveEditGuard from "./_components/clinic/LiveEditGuard";
import { ReviewBar, ReviewPanel } from "./_components/clinic/ReviewPanel";
import { Alert, Button, Card, Skeleton } from "./_components/clinic/ui";
import Setting from "./_components/Setting";

const TABS = [
  { id: "overview", icon: LayoutDashboard },
  { id: "appointments", icon: CalendarCheck },
  { id: "reviews", icon: Star },
  { id: "profile", icon: Building2 },
  { id: "location", icon: MapPin },
  { id: "photos", icon: Images },
  { id: "services", icon: Stethoscope },
  { id: "availability", icon: Clock },
  { id: "documents", icon: FileText },
  { id: "setting", icon: Settings },
] as const;

export type ClinicTab = (typeof TABS)[number]["id"];

function Portal({ clinic }: { clinic: MyClinic }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  const [tab, setTab] = useState<ClinicTab>("overview");
  const activeTabRef = useRef<HTMLButtonElement>(null);

  // On phones the tabs scroll sideways: keep the selected one visible.
  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);

  const bookingsKey = ["clinic-bookings", userId];
  const bookings = useQuery({
    queryKey: bookingsKey,
    queryFn: () => getAppointments(accessToken),
    enabled: Boolean(accessToken),
  });
  const updateBooking = useMutation({
    mutationFn: (input: { id: number; status: AppointmentStatus }) =>
      updateAppointmentStatus(input.id, input.status, accessToken),
    onSettled: () =>
      Promise.all([bookingsKey, myClinicKey(userId)].map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });

  // The owner's own bookings as a patient elsewhere don't belong here.
  const appointments = (bookings.data?.data ?? []).filter((item) => item.clinic === clinic.profile.id);
  const summary = bookings.data?.summary;

  return (
    <LiveEditGuard isLive={clinic.is_live}>
      <header className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight break-words text-gray-900 sm:text-3xl">{clinic.clinic_name}</h1>
        <p className="mt-1 text-sm break-all text-gray-500">{clinic.email}</p>
      </header>

      {tab === "overview" ? (
        <ReviewPanel clinic={clinic} onTab={setTab} />
      ) : (
        <ReviewBar clinic={clinic} onOpen={() => setTab("overview")} />
      )}

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:gap-8">
        <nav aria-label={t("clinic.portal.menu")} className="shrink-0 lg:w-60">
          <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:rounded-3xl lg:border lg:border-gray-100 lg:bg-white lg:p-2 lg:shadow-xs">
            {TABS.map(({ id, icon: Icon }) => {
              const isActive = tab === id;
              const badge = id === "appointments" ? summary?.pending ?? 0 : 0;
              return (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    ref={isActive ? activeTabRef : undefined}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setTab(id)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-4 py-2.5 text-start text-sm font-semibold whitespace-nowrap transition ${
                      isActive ? "bg-sky-500 text-white" : "bg-white text-gray-600 hover:bg-sky-50 hover:text-sky-700"
                    } max-lg:border max-lg:border-gray-200`}
                  >
                    <Icon size={17} className="shrink-0" />
                    <span className="flex-1">{t(`clinic.portal.tabs.${id}`)}</span>
                    {badge > 0 && (
                      <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${isActive ? "bg-white text-sky-600" : "bg-amber-100 text-amber-800"}`}>{badge}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">
          {(tab === "overview" || tab === "appointments") && bookings.isError && (
            <div className="mb-4"><Alert tone="error">{errorMessage(bookings.error, t("clinic.loadFailed"))}</Alert></div>
          )}
          {tab === "overview" && <ClinicOverview clinic={clinic} appointments={appointments} summary={summary} onTab={setTab} />}
          {tab === "appointments" &&
            (bookings.isLoading ? (
              <Skeleton />
            ) : (
              <ClinicAppointments
                appointments={appointments}
                summary={summary}
                isUpdating={updateBooking.isPending}
                error={updateBooking.isError ? errorMessage(updateBooking.error, t("clinic.saveFailed")) : ""}
                onUpdateStatus={(id, status) => updateBooking.mutate({ id, status })}
              />
            ))}
          {tab === "reviews" && (
            <Card title={t("reviews.title")} text={t("reviews.portalText")}>
              <ReviewList clinicId="me" />
            </Card>
          )}
          {tab === "profile" && <ClinicProfileForm clinic={clinic} />}
          {tab === "location" && <ClinicLocation clinic={clinic} />}
          {tab === "photos" && <ClinicPhotos clinic={clinic} />}
          {tab === "services" && <ClinicServices clinic={clinic} />}
          {tab === "availability" && <ClinicAvailability />}
          {tab === "documents" && <ClinicDocuments clinic={clinic} />}
          {tab === "setting" && <Setting />}
        </div>
      </div>
    </LiveEditGuard>
  );
}

export default function ClinicOwnerPortal() {
  const { t } = useTranslation();
  const { data: clinic, isLoading, isError, error, refetch } = useMyClinic();

  if (isLoading) return <Skeleton rows={3} />;
  if (isError)
    return (
      <div className="space-y-3">
        <Alert tone="error">{errorMessage(error, t("clinic.loadFailed"))}</Alert>
        <Button onClick={() => refetch()}>{t("common.tryAgain")}</Button>
      </div>
    );
  // Signed up but no clinic yet: continue the registration.
  if (!clinic) return <Navigate to="/list-your-clinic" replace />;
  return <Portal clinic={clinic} />;
}

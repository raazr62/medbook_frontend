import { AlertCircle, ArrowRight, BedDouble, CalendarCheck, CheckCircle2, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useBookingText } from "../../../../components/booking/useBookingText";
import type { Booking, BookingSummary } from "../../../../lib/bookingApi";
import type { MyClinic } from "../../../../lib/clinicPortalApi";
import type { ClinicTab } from "../../ClinicOwnerPortal";
import { ReviewHistory } from "./ReviewPanel";
import { Button, Card, EmptyState } from "../../../../components/common/ui";

type Props = {
  clinic: MyClinic;
  appointments: Booking[];
  summary?: BookingSummary;
  onTab: (tab: ClinicTab) => void;
};

export default function ClinicOverview({ clinic, appointments, summary, onTab }: Props) {
  const { t } = useTranslation();
  const { dates } = useBookingText();
  const pending = appointments.filter((item) => item.status === "pending").slice(0, 5);

  const stats = [
    { key: "total", value: summary?.total ?? 0, icon: <CalendarCheck size={20} />, look: "bg-sky-50 text-sky-600" },
    { key: "pending", value: summary?.pending ?? 0, icon: <AlertCircle size={20} />, look: "bg-amber-50 text-amber-600" },
    { key: "confirmed", value: summary?.confirmed ?? 0, icon: <CheckCircle2 size={20} />, look: "bg-emerald-50 text-emerald-600" },
    { key: "services", value: clinic.profile.treatments.filter((s) => s.is_active).length, icon: <Stethoscope size={20} />, look: "bg-purple-50 text-purple-600" },
    { key: "beds", value: clinic.total_beds ?? 0, icon: <BedDouble size={20} />, look: "bg-gray-100 text-gray-600" },
  ] as const;

  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <li key={stat.key} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.look}`}>{stat.icon}</span>
            <p className="mt-3 text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500">{t(`clinic.overview.stats.${stat.key}`)}</p>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <Card
          title={t("clinic.overview.requests")}
          action={<Button tone="soft" onClick={() => onTab("appointments")}>{t("clinic.overview.allBookings")} <ArrowRight size={15} className="rtl:rotate-180" /></Button>}
        >
          {pending.length === 0 ? (
            <EmptyState icon={<CalendarCheck size={22} />} title={t("clinic.overview.noRequests")} text={t("clinic.overview.noRequestsText")} />
          ) : (
            <ul className="divide-y divide-gray-100">
              {pending.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">{item.patient_detail?.full_name ?? t("clinic.bookings.unknownPatient")}</p>
                    <p className="text-xs text-gray-500">{dates((item.schedules ?? []).map((s) => s.treatment_date))}</p>
                  </div>
                  <Button tone="soft" onClick={() => onTab("appointments")}>{t("clinic.overview.open")}</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <ReviewHistory clinic={clinic} />
      </div>
    </div>
  );
}

import { useState } from "react";
import { AlertTriangle, Calendar, CalendarCheck, Clock, Eye, Search, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { AppointmentListItem, AppointmentStatus, AppointmentSummary } from "../../../../lib/clinicApi";
import { useBookingText } from "../bookings/useBookingText";
import AppointmentDetailsModal from "./AppointmentDetailsModal";
import { STATUS_LOOK, needsIsolation, nextStatuses } from "./appointmentStatus";
import { Alert, Button, Card, EmptyState } from "./ui";

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"] as const;

type Props = {
  appointments: AppointmentListItem[];
  summary?: AppointmentSummary;
  isUpdating: boolean;
  error: string;
  onUpdateStatus: (id: number, status: AppointmentStatus) => void;
};

export default function ClinicAppointments({ appointments, summary, isUpdating, error, onUpdateStatus }: Props) {
  const { t } = useTranslation();
  const { dates, shiftNames, treatment, money } = useBookingText();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  const search = query.trim().toLowerCase();
  const visible = appointments.filter(
    (item) =>
      (filter === "all" || item.status === filter) &&
      [item.patient_detail?.full_name, item.patient_detail?.email, item.appointment_id].some((value) =>
        (value ?? "").toLowerCase().includes(search)
      )
  );
  const open = appointments.find((item) => item.id === openId) ?? null;

  return (
    <Card title={t("clinic.bookings.title")} text={t("clinic.bookings.text")}>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">{t("clinic.bookings.search")}</span>
            <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("clinic.bookings.search")}
              className="w-full rounded-xl border border-gray-200 py-2.5 ps-10 pe-4 text-sm outline-none focus:border-sky-400"
            />
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] lg:pb-0">
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
                  filter === key ? "bg-sky-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {t(`clinic.bookings.filters.${key}`)} {summary && `(${key === "all" ? summary.total : summary[key]})`}
              </button>
            ))}
          </div>
        </div>

        {error && <Alert tone="error">{error}</Alert>}

        {visible.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck size={22} />}
            title={appointments.length ? t("clinic.bookings.noMatch") : t("clinic.bookings.empty")}
            text={appointments.length ? undefined : t("clinic.bookings.emptyText")}
          />
        ) : (
          <ul className="space-y-3">
            {visible.map((item) => {
              const schedules = item.schedules ?? [];
              return (
                <li key={item.id} className="rounded-2xl border border-gray-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold break-words text-gray-900">{item.patient_detail?.full_name ?? t("clinic.bookings.unknownPatient")}</p>
                      <p className="text-xs break-all text-gray-500">{item.patient_detail?.email}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LOOK[item.status]}`}>{t(`clinic.bookings.filters.${item.status}`)}</span>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600">
                    <li className="flex items-center gap-1.5"><Stethoscope size={14} className="text-sky-500" /> {treatment(item.treatment_type?.treatment_type ?? "")}</li>
                    <li className="flex items-center gap-1.5"><Calendar size={14} className="text-sky-500" /> {dates(schedules.map((s) => s.treatment_date).sort())}</li>
                    <li className="flex items-center gap-1.5"><Clock size={14} className="text-sky-500" /> {shiftNames([...new Set(schedules.map((s) => s.shift))])}</li>
                    <li className="font-semibold text-gray-900">{money(Number(item.total_price) || 0)}</li>
                    {needsIsolation(item) && (
                      <li className="flex items-center gap-1 font-semibold text-amber-700"><AlertTriangle size={14} /> {t("clinic.bookings.isolation")}</li>
                    )}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <Button tone="soft" className="!py-2 !text-xs" onClick={() => setOpenId(item.id)}><Eye size={14} /> {t("clinic.bookings.details")}</Button>
                    {nextStatuses(item.status).map((status) => (
                      <Button
                        key={status}
                        tone={status === "cancelled" ? "danger" : "success"}
                        className="!py-2 !text-xs"
                        disabled={isUpdating}
                        onClick={() => onUpdateStatus(item.id, status)}
                      >
                        {t(`clinic.bookings.actions.${status}`)}
                      </Button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {open && <AppointmentDetailsModal appointment={open} onClose={() => setOpenId(null)} />}
    </Card>
  );
}

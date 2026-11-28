import { useState } from "react";
import { AlertTriangle, CalendarOff, Plus, Save, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import {
  addBlackoutDate,
  deleteBlackoutDate,
  saveAvailability,
  useAvailability,
  useAvailabilityAction,
  type AvailabilitySettings,
  type Weekday,
} from "../../../../lib/clinicPortalApi";
import { useBookingText } from "../../../../components/booking/useBookingText";
import { errorMessage } from "../../../../lib/errorMessage";
import { Alert, Button, Card, EmptyState, Skeleton } from "../../../../components/common/ui";

const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
// 2024-01-01 was a Monday.
const weekdayName = (day: Weekday, locale: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2024, 0, 1 + WEEKDAYS.indexOf(day)));

const today = () => new Date().toLocaleDateString("sv"); // YYYY-MM-DD, local time

function Hours({ settings }: { settings: AvailabilitySettings }) {
  const { t, i18n } = useTranslation();
  const [days, setDays] = useState(settings.weekly_schedule);
  const [shifts, setShifts] = useState(settings.shift_timings);
  const save = useAvailabilityAction(saveAvailability);

  const setShift = (index: number, change: Partial<(typeof shifts)[number]>) => {
    save.reset();
    setShifts((current) => current.map((shift, i) => (i === index ? { ...shift, ...change } : shift)));
  };

  return (
    <Card title={t("clinic.availability.title")} text={t("clinic.availability.text")}>
      <div className="space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">{t("clinic.availability.days")}</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {days.map((day, index) => (
              <button
                key={day.day_of_week}
                type="button"
                aria-pressed={day.is_open}
                onClick={() => {
                  save.reset();
                  setDays((current) => current.map((item, i) => (i === index ? { ...item, is_open: !item.is_open } : item)));
                }}
                className={`cursor-pointer rounded-2xl border px-2 py-3 text-center text-sm font-bold transition ${
                  day.is_open ? "border-sky-300 bg-sky-50 text-sky-900" : "border-gray-200 bg-gray-50 text-gray-400"
                }`}
              >
                {weekdayName(day.day_of_week, i18n.resolvedLanguage || "en")}
                <span className="mt-1 block text-[11px] font-medium">{day.is_open ? t("clinic.availability.open") : t("clinic.availability.closed")}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {shifts.map((shift, index) => (
            <fieldset key={shift.shift} className={`rounded-2xl border p-4 ${shift.is_enabled ? "border-gray-200" : "border-gray-100 bg-gray-50"}`}>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-sm font-bold text-gray-900">
                {t(`account.bookings.shifts.${shift.shift}`)}
                <input type="checkbox" checked={shift.is_enabled} onChange={(e) => setShift(index, { is_enabled: e.target.checked })} className="h-4 w-4 accent-sky-600" />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["start_time", "end_time"] as const).map((field) => (
                  <FormField key={field} label={t(`clinic.availability.${field}`)}>
                    {(id) => <input id={id} type="time" disabled={!shift.is_enabled} value={shift[field]?.slice(0, 5) ?? ""} onChange={(e) => setShift(index, { [field]: e.target.value || null })} className={inputClassName(false, "!px-2")} />}
                  </FormField>
                ))}
              </div>
              <div className="mt-2">
                <FormField label={t("clinic.availability.capacity")}>
                  {(id) => <input id={id} type="number" min={0} disabled={!shift.is_enabled} value={shift.capacity} onChange={(e) => setShift(index, { capacity: Math.max(0, Number(e.target.value) || 0) })} className={inputClassName()} />}
                </FormField>
              </div>
            </fieldset>
          ))}
        </div>

        {save.isError && <Alert tone="error">{errorMessage(save.error, t("clinic.saveFailed"))}</Alert>}
        {save.isSuccess && <Alert tone="success">{t("clinic.availability.saved")}</Alert>}
        <div className="flex justify-end">
          <Button disabled={save.isPending} onClick={() => save.mutate({ weekly_schedule: days, shift_timings: shifts })}>
            <Save size={15} /> {save.isPending ? t("clinic.saving") : t("clinic.save")}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function BlockedDates({ dates }: { dates: AvailabilitySettings["blackout_dates"] }) {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState({ date: "", reason: "" });
  const add = useAvailabilityAction(addBlackoutDate);
  const remove = useAvailabilityAction(deleteBlackoutDate);
  const format = new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "full" });
  const failed = [add, remove].find((action) => action.isError);

  return (
    <Card title={t("clinic.availability.blockedTitle")} text={t("clinic.availability.blockedText")}>
      <div className="space-y-4">
        {failed && <Alert tone="error">{errorMessage(failed.error, t("clinic.saveFailed"))}</Alert>}
        <form
          className="grid items-end gap-3 sm:grid-cols-[180px_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate(form, { onSuccess: () => setForm({ date: "", reason: "" }) });
          }}
        >
          <FormField label={t("clinic.availability.date")}>
            {(id) => <input id={id} type="date" required min={today()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClassName()} />}
          </FormField>
          <FormField label={t("clinic.availability.reason")}>
            {(id) => <input id={id} maxLength={255} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputClassName()} />}
          </FormField>
          <Button type="submit" disabled={!form.date || add.isPending}><Plus size={15} /> {t("clinic.availability.block")}</Button>
        </form>
        {dates.length === 0 ? (
          <EmptyState icon={<CalendarOff size={22} />} title={t("clinic.availability.noBlocked")} />
        ) : (
          <ul className="space-y-2">
            {dates.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 p-3.5 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">{format.format(new Date(`${item.date}T00:00:00`))}</p>
                  {item.reason && <p className="text-xs break-words text-gray-500">{item.reason}</p>}
                </div>
                <Button tone="danger" className="!p-2.5" disabled={remove.isPending} onClick={() => remove.mutate(item.id)} aria-label={t("clinic.availability.unblock", { date: item.date })}><Trash2 size={15} /></Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

/** Bookings on days or shifts that were closed afterwards: closing does not cancel them. */
function ClosedBookings({ items, onBookings }: { items: AvailabilitySettings["closed_bookings"]; onBookings: () => void }) {
  const { t, formatDate, shift } = useBookingText();
  if (!items.length) return null;
  return (
    <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={17} className="shrink-0" /> {t("clinic.availability.closedTitle")}</p>
      <p className="mt-1">{t("clinic.availability.closedText")}</p>
      <ul className="mt-2 list-disc ps-5">
        {items.map((item) => (
          <li key={`${item.booking}-${item.date}`}>
            {item.number}: {formatDate(item.date)}, {shift({ shift: item.shift })}
          </li>
        ))}
      </ul>
      <Button tone="soft" className="mt-3" onClick={onBookings}>{t("clinic.availability.openBookings")}</Button>
    </div>
  );
}

/** Opening days, shifts and blocked dates. Saved at once, no review needed. */
export default function ClinicAvailability({ onBookings }: { onBookings: () => void }) {
  const { t } = useTranslation();
  const { data, isLoading, error } = useAvailability();
  if (isLoading) return <Skeleton />;
  if (!data) return <Alert tone="error">{errorMessage(error, t("clinic.loadFailed"))}</Alert>;
  return (
    <div className="space-y-6">
      <ClosedBookings items={data.closed_bookings} onBookings={onBookings} />
      <Hours settings={data} />
      <BlockedDates dates={data.blackout_dates} />
    </div>
  );
}

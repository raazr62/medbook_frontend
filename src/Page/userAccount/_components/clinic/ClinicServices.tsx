import { useState } from "react";
import { Pencil, Plus, Stethoscope, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import {
  deleteService,
  saveService,
  useClinicAction,
  type ClinicService,
  type MyClinic,
  type ServiceInput,
} from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { useLiveEditGuard } from "./liveEdit";
import { Alert, Button, Card, EmptyState } from "../../../../components/common/ui";

const EMPTY: ServiceInput = {
  treatment_name: "", treatment_code: "", price: "", duration: "", description: "", is_active: true,
};

function ServiceForm({ service, onClose }: { service?: ClinicService; onClose: () => void }) {
  const { t } = useTranslation();
  const guard = useLiveEditGuard();
  const save = useClinicAction(saveService);
  const [form, setForm] = useState<ServiceInput>(service ?? EMPTY);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});
  const set = (change: Partial<ServiceInput>) => setForm((current) => ({ ...current, ...change }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = {
      name: form.treatment_name.trim() ? undefined : t("validation.required"),
      price: Number(form.price) > 0 ? undefined : t("validation.pricePositive"),
    };
    setErrors(found);
    if (found.name || found.price) return;
    guard(() => save.mutate({ ...form, id: service?.id }, { onSuccess: onClose }));
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50/30 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t("clinic.services.name")} error={errors.name}>
          {(id) => <input id={id} value={form.treatment_name} maxLength={255} onChange={(e) => set({ treatment_name: e.target.value })} className={inputClassName(!!errors.name)} />}
        </FormField>
        <FormField label={t("clinic.services.type")}>
          {(id) => (
            <select id={id} value={form.treatment_code ?? ""} onChange={(e) => set({ treatment_code: e.target.value })} className={inputClassName(false, "bg-white")}>
              <option value="">{t("clinic.services.otherType")}</option>
              <option value="HD">{t("account.bookings.treatments.HD")}</option>
              <option value="HDF">{t("account.bookings.treatments.HDF")}</option>
            </select>
          )}
        </FormField>
        <FormField label={t("clinic.services.price")} error={errors.price}>
          {(id) => <input id={id} type="number" min={0} step="0.01" inputMode="decimal" value={form.price} onChange={(e) => set({ price: e.target.value })} className={inputClassName(!!errors.price)} />}
        </FormField>
        <FormField label={t("clinic.services.duration")}>
          {(id) => <input id={id} value={form.duration ?? ""} maxLength={100} onChange={(e) => set({ duration: e.target.value })} className={inputClassName()} />}
        </FormField>
      </div>
      <FormField label={t("clinic.services.description")}>
        {(id) => <textarea id={id} rows={2} value={form.description ?? ""} onChange={(e) => set({ description: e.target.value })} className={inputClassName()} />}
      </FormField>
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={form.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="h-4 w-4 accent-sky-600" />
        {t("clinic.services.active")}
      </label>
      {save.isError && <Alert tone="error">{errorMessage(save.error, t("clinic.saveFailed"))}</Alert>}
      <div className="flex justify-end gap-2">
        <Button tone="soft" onClick={onClose}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={save.isPending}>{save.isPending ? t("clinic.saving") : t("clinic.save")}</Button>
      </div>
    </form>
  );
}

export default function ClinicServices({ clinic }: { clinic: MyClinic }) {
  const { t, i18n } = useTranslation();
  const guard = useLiveEditGuard();
  const remove = useClinicAction(deleteService);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const services = clinic.profile.treatments;
  const money = new Intl.NumberFormat(i18n.resolvedLanguage || "en", { style: "currency", currency: "USD" });

  return (
    <Card
      title={t("clinic.services.title")}
      text={t("clinic.services.text")}
      action={editing !== "new" && <Button onClick={() => setEditing("new")}><Plus size={15} /> {t("clinic.services.add")}</Button>}
    >
      <div className="space-y-3">
        {remove.isError && <Alert tone="error">{errorMessage(remove.error, t("clinic.saveFailed"))}</Alert>}
        {editing === "new" && <ServiceForm onClose={() => setEditing(null)} />}
        {services.length === 0 && editing !== "new" && (
          <EmptyState icon={<Stethoscope size={22} />} title={t("clinic.services.empty")} text={t("clinic.services.emptyText")} />
        )}
        {services.map((service) =>
          editing === service.id ? (
            <ServiceForm key={service.id} service={service} onClose={() => setEditing(null)} />
          ) : (
            <article key={service.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-gray-200 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words text-gray-900">
                  {service.treatment_name}
                  {!service.is_active && <span className="ms-2 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">{t("clinic.services.inactive")}</span>}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">{[service.duration, service.description].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex items-center gap-2">
                {Number(service.price) > 0 ? (
                  <span className="text-base font-bold text-gray-900">{money.format(Number(service.price))}</span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">{t("clinic.services.noPrice")}</span>
                )}
                <Button tone="soft" className="!p-2.5" onClick={() => setEditing(service.id)} aria-label={t("clinic.services.edit", { name: service.treatment_name })}><Pencil size={15} /></Button>
                <Button tone="danger" className="!p-2.5" disabled={remove.isPending} onClick={() => guard(() => remove.mutate(service.id))} aria-label={t("clinic.services.remove", { name: service.treatment_name })}><Trash2 size={15} /></Button>
              </div>
            </article>
          )
        )}
      </div>
    </Card>
  );
}

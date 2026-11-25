import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Circle, Clock, EyeOff, ExternalLink, Send, XCircle, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  submitClinic,
  useClinicAction,
  type ClinicStatus,
  type MyClinic,
  type RequirementCode,
} from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import type { ClinicTab } from "../../ClinicOwnerPortal";
import { Alert, Button, Card } from "../../../../components/common/ui";

const LOOK: Record<ClinicStatus, { icon: LucideIcon; box: string; chip: string }> = {
  pending: { icon: Clock, box: "border-amber-200 bg-amber-50/60", chip: "bg-amber-100 text-amber-800" },
  changes_requested: { icon: AlertCircle, box: "border-blue-200 bg-blue-50/60", chip: "bg-blue-100 text-blue-800" },
  approved: { icon: CheckCircle2, box: "border-emerald-200 bg-emerald-50/60", chip: "bg-emerald-100 text-emerald-800" },
  draft: { icon: EyeOff, box: "border-gray-300 bg-gray-50", chip: "bg-gray-200 text-gray-800" },
  rejected: { icon: XCircle, box: "border-red-200 bg-red-50/60", chip: "bg-red-100 text-red-800" },
};

/** Where each missing item can be fixed. */
const TAB_FOR: Record<RequirementCode, ClinicTab> = {
  location: "location",
  description: "profile",
  photo: "photos",
  service: "services",
  licence: "documents",
};

const REQUIREMENTS: RequirementCode[] = ["location", "description", "photo", "service", "licence"];

/**
 * The registration itself is submitted before photos and prices exist, so while
 * it is the only submission the owner still has to say "we are ready".
 */
const awaitsSubmit = (clinic: MyClinic) =>
  clinic.status === "pending"
    ? clinic.history.filter((event) => event.kind === "submitted").length <= 1
    : clinic.status !== "approved";

/** One line for the other tabs, so their content stays in view. */
export function ReviewBar({ clinic, onOpen }: { clinic: MyClinic; onOpen: () => void }) {
  const { t } = useTranslation();
  const { icon: Icon, box, chip } = LOOK[clinic.status];
  return (
    <section className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 ${box}`}>
      <p className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-gray-700">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${chip}`}>
          <Icon size={13} /> {t(`clinic.status.${clinic.status}.label`)}
        </span>
        {!clinic.is_live &&
          t("clinic.review.checklist", { done: REQUIREMENTS.length - clinic.missing.length, total: REQUIREMENTS.length })}
      </p>
      <button type="button" onClick={onOpen} className="cursor-pointer text-sm font-semibold text-sky-700 hover:underline">
        {clinic.can_submit && awaitsSubmit(clinic) ? t("clinic.review.submit") : t("clinic.review.details")}
      </button>
    </section>
  );
}

/** Status, what is missing, the reviewer's request, and Submit for review. */
export function ReviewPanel({ clinic, onTab }: { clinic: MyClinic; onTab: (tab: ClinicTab) => void }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const submit = useClinicAction(submitClinic);
  const { icon: Icon, box, chip } = LOOK[clinic.status];

  return (
    <section className={`rounded-3xl border p-5 sm:p-6 ${box}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${chip}`}>
            <Icon size={13} /> {t(`clinic.status.${clinic.status}.label`)}
          </span>
          <h2 className="mt-2 text-lg font-bold text-gray-900">{t(`clinic.status.${clinic.status}.title`)}</h2>
          <p className="mt-0.5 max-w-2xl text-sm text-gray-600">{t(`clinic.status.${clinic.status}.text`)}</p>
        </div>
        {clinic.is_live && (
          <Link
            to={`/clinic-details/id/${clinic.profile.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-sky-700 shadow-xs hover:bg-sky-50"
          >
            <ExternalLink size={15} /> {t("clinic.review.viewListing")}
          </Link>
        )}
      </div>

      {clinic.open_request && (
        <div className="mt-4 rounded-2xl bg-white p-4 text-sm">
          <p className="font-semibold text-gray-900">{t("clinic.review.requestTitle")}</p>
          <p className="mt-1 break-words whitespace-pre-wrap text-gray-700">{clinic.open_request.message}</p>
        </div>
      )}
      {clinic.status === "rejected" && clinic.rejection_reason && (
        <div className="mt-4 rounded-2xl bg-white p-4 text-sm">
          <p className="font-semibold text-gray-900">{t("clinic.review.reason")}</p>
          <p className="mt-1 break-words whitespace-pre-wrap text-gray-700">{clinic.rejection_reason}</p>
        </div>
      )}

      {!clinic.is_live && (
        <div className="mt-4 rounded-2xl bg-white p-4">
          <p className="mb-2 text-sm font-semibold text-gray-900">
            {t("clinic.review.checklist", { done: REQUIREMENTS.length - clinic.missing.length, total: REQUIREMENTS.length })}
          </p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {REQUIREMENTS.map((code) => {
              const done = !clinic.missing.includes(code);
              return (
                <li key={code} className="flex items-start gap-2 text-sm">
                  {done ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" /> : <Circle size={16} className="mt-0.5 shrink-0 text-gray-300" />}
                  {done && !clinic.open_request?.requested_items.includes(code) ? (
                    <span className="text-gray-600">{t(`clinic.requirements.${code}`)}</span>
                  ) : (
                    <button type="button" onClick={() => onTab(TAB_FOR[code])} className="cursor-pointer text-start font-medium text-sky-700 hover:underline">
                      {t(`clinic.requirements.${code}`)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {awaitsSubmit(clinic) && (
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">{t("clinic.review.messageLabel")}</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              rows={2}
              className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-200"
            />
          </label>
          {submit.isError && <Alert tone="error">{errorMessage(submit.error, t("clinic.saveFailed"))}</Alert>}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              tone="success"
              disabled={!clinic.can_submit || submit.isPending}
              onClick={() => submit.mutate(message, { onSuccess: () => setMessage("") })}
            >
              <Send size={15} className="rtl:-scale-x-100" /> {submit.isPending ? t("clinic.review.submitting") : t("clinic.review.submit")}
            </Button>
            {!clinic.can_submit && <span className="text-xs text-gray-500">{t("clinic.review.completeFirst")}</span>}
          </div>
        </div>
      )}
    </section>
  );
}

/** What happened so far, newest first. */
export function ReviewHistory({ clinic }: { clinic: MyClinic }) {
  const { t, i18n } = useTranslation();
  const format = new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "medium", timeStyle: "short" });
  return (
    <Card title={t("clinic.review.history")}>
      <ol className="space-y-3">
        {clinic.history.map((event) => (
          <li key={event.id} className="border-s-2 border-gray-200 ps-3 text-sm">
            <p className="font-semibold text-gray-900">{t(`clinic.events.${event.kind}`)}</p>
            <p className="text-xs text-gray-500">{format.format(new Date(event.created_at))}</p>
            {event.message && event.kind !== "edited" && (
              <p className="mt-1 break-words whitespace-pre-wrap text-gray-700">{event.message}</p>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

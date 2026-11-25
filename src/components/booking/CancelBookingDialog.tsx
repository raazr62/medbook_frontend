import { useId, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { CANCEL_CODES, useChangeStatus, type Booking, type CancelCode } from "../../lib/bookingApi";
import { errorMessage } from "../../lib/errorMessage";
import Dialog from "../common/Dialog";
import { Alert, Button } from "../common/ui";

type Props = {
  booking: Booking;
  /** Patients choose a reason from the list; clinics write one. */
  by: "patient" | "clinic";
  onClose: () => void;
};

const MAX_REASON = 500; // as in the backend

/** Asks before a booking is cancelled. Stays open until the server has answered. */
export default function CancelBookingDialog({ booking, by, onClose }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [reason, setReason] = useState("");
  const [code, setCode] = useState<CancelCode>();
  const [missing, setMissing] = useState<"code" | "reason">();
  const change = useChangeStatus();
  const needsWords = by === "clinic" || code === "other";
  const kind = by === "patient" ? "patient" : booking.status === "pending" ? "decline" : "clinic";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = by === "patient" && !code ? "code" : needsWords && !reason.trim() ? "reason" : undefined;
    setMissing(found);
    if (!found) change.mutate({ id: booking.id, status: "cancelled", reason: reason.trim(), code }, { onSuccess: onClose });
  };

  return (
    <Dialog labelledBy={`${id}-title`} onClose={onClose} isBusy={change.isPending} className="max-w-2xl overflow-y-auto p-6 sm:p-8">
      <form onSubmit={submit} noValidate>
        <h2 id={`${id}-title`} className="text-xl font-semibold text-gray-900">{t(`booking.cancel.${kind}.title`)}</h2>
        <p className="mt-1 text-sm text-gray-500">{t(`booking.cancel.${kind}.text`)}</p>

        {by === "patient" && (
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-gray-700">{t("booking.cancel.why")}</legend>
            <div className="mt-2 grid gap-1 sm:grid-cols-2 sm:gap-2">
              {CANCEL_CODES.map((value) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-sm transition ${
                    code === value ? "border-sky-300 bg-sky-50 text-sky-900" : "border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${id}-code`}
                    value={value}
                    checked={code === value}
                    onChange={() => {
                      setCode(value);
                      setMissing(undefined);
                    }}
                    className="h-4 w-4 shrink-0 accent-sky-500"
                  />
                  {t(`booking.cancel.codes.${value}`)}
                </label>
              ))}
            </div>
            {missing === "code" && <p role="alert" className="mt-1 text-sm text-red-600">{t("booking.cancel.codeRequired")}</p>}
          </fieldset>
        )}

        <label htmlFor={`${id}-reason`} className="mt-5 block text-sm font-semibold text-gray-700">
          {t(by === "clinic" ? "booking.cancel.reason" : needsWords ? "booking.cancel.describe" : "booking.cancel.details")}
        </label>
        <textarea
          id={`${id}-reason`}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setMissing(undefined);
          }}
          maxLength={MAX_REASON}
          rows={3}
          aria-invalid={missing === "reason"}
          className={`mt-2 w-full rounded-xl border p-3 text-sm text-gray-700 outline-none focus:border-sky-400 ${missing === "reason" ? "border-red-400" : "border-gray-200"}`}
        />
        {missing === "reason" && (
          <p role="alert" className="text-sm text-red-600">
            {t(by === "clinic" ? "booking.cancel.reasonRequired" : "booking.cancel.describeRequired")}
          </p>
        )}
        {change.isError && <div className="mt-3"><Alert tone="error">{errorMessage(change.error, t("booking.cancel.failed"))}</Alert></div>}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button tone="soft" disabled={change.isPending} onClick={onClose}>{t("booking.cancel.keep")}</Button>
          <Button type="submit" tone="danger" disabled={change.isPending}>
            {change.isPending ? t("booking.cancel.sending") : t(`booking.cancel.${kind}.confirm`)}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

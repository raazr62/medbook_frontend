import { useId, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useChangeStatus, type Booking } from "../../lib/bookingApi";
import { errorMessage } from "../../lib/errorMessage";
import Dialog from "../common/Dialog";
import { Alert, Button } from "../common/ui";

type Props = {
  booking: Booking;
  /** Clinics decline or cancel and have to say why; patients may. */
  by: "patient" | "clinic";
  onClose: () => void;
};

const MAX_REASON = 500; // as in the backend

/** Asks before a booking is cancelled. Stays open until the server has answered. */
export default function CancelBookingDialog({ booking, by, onClose }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [reason, setReason] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const change = useChangeStatus();
  const kind = by === "patient" ? "patient" : booking.status === "pending" ? "decline" : "clinic";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const missing = by === "clinic" && !reason.trim();
    setIsMissing(missing);
    if (!missing) change.mutate({ id: booking.id, status: "cancelled", reason: reason.trim() }, { onSuccess: onClose });
  };

  return (
    <Dialog labelledBy={`${id}-title`} onClose={onClose} isBusy={change.isPending}>
      <form onSubmit={submit} noValidate>
        <h2 id={`${id}-title`} className="text-xl font-semibold text-gray-900">{t(`booking.cancel.${kind}.title`)}</h2>
        <p className="mt-1 text-sm text-gray-500">{t(`booking.cancel.${kind}.text`)}</p>

        <label htmlFor={`${id}-reason`} className="mt-5 block text-sm font-semibold text-gray-700">
          {t(by === "clinic" ? "booking.cancel.reason" : "booking.cancel.reasonOptional")}
        </label>
        <textarea
          id={`${id}-reason`}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setIsMissing(false);
          }}
          maxLength={MAX_REASON}
          rows={3}
          aria-invalid={isMissing}
          className={`mt-2 w-full rounded-xl border p-3 text-sm text-gray-700 outline-none focus:border-sky-400 ${isMissing ? "border-red-400" : "border-gray-200"}`}
        />
        {isMissing && <p role="alert" className="text-sm text-red-600">{t("booking.cancel.reasonRequired")}</p>}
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

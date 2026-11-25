import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { errorMessage } from "../../../lib/errorMessage";
import { MAX_REVIEW_LENGTH, useSaveReview, type OwnReview } from "../../../lib/reviewApi";
import { Alert, Button } from "./clinic/ui";

type Props = {
  clinicId: number;
  clinicName: string;
  /** The review to change; `null` writes a new one. */
  review: OwnReview | null;
  onClose: () => void;
  onSaved: (message: string) => void;
};

/** Write, change or delete my review. Stays open until the server has answered. */
export default function ReviewModal({ clinicId, clinicName, review, onClose, onSaved }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [starsMissing, setStarsMissing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const save = useSaveReview(clinicId);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector<HTMLInputElement>("input:checked")?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const send = (next: { rating: number; comment: string } | null, message: string) =>
    save.mutate(next, {
      onSuccess: () => {
        onSaved(message);
        onClose();
      },
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setStarsMissing(!rating);
    if (rating) send({ rating, comment: comment.trim() }, t("reviews.saved"));
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => {
        e.preventDefault();
        if (!save.isPending) onClose();
      }}
      className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl backdrop:bg-black/50 sm:p-8"
    >
      <form onSubmit={submit} noValidate>
        <h2 id={`${id}-title`} className="text-xl font-semibold text-gray-900">
          {review ? t("reviews.editTitle") : t("reviews.writeTitle")}
        </h2>
        <p className="mt-1 text-sm break-words text-gray-500">{clinicName}</p>

        <fieldset className="mt-5" onMouseLeave={() => setHovered(0)}>
          <legend className="text-sm font-semibold text-gray-700">{t("reviews.rating")}</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <label
                key={star}
                onMouseEnter={() => setHovered(star)}
                className="cursor-pointer rounded-lg p-1 focus-within:ring-2 focus-within:ring-sky-400"
              >
                <input
                  type="radio"
                  name={`${id}-rating`}
                  value={star}
                  checked={rating === star}
                  onChange={() => {
                    setRating(star);
                    setStarsMissing(false);
                  }}
                  aria-label={t("reviews.stars", { rating: star })}
                  className="sr-only"
                />
                <Star size={32} className={star <= (hovered || rating) ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
              </label>
            ))}
          </div>
          {starsMissing && <p role="alert" className="mt-1 text-sm text-red-600">{t("reviews.ratingRequired")}</p>}
        </fieldset>

        <label htmlFor={`${id}-comment`} className="mt-5 block text-sm font-semibold text-gray-700">{t("reviews.comment")}</label>
        <textarea
          id={`${id}-comment`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={MAX_REVIEW_LENGTH}
          rows={5}
          placeholder={t("reviews.commentPlaceholder")}
          aria-describedby={`${id}-hint`}
          className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-700 outline-none focus:border-sky-400"
        />
        <div className="flex items-start justify-between gap-4 text-xs text-gray-500">
          <p id={`${id}-hint`}>{t("reviews.privacy")}</p>
          <span className="shrink-0 tabular-nums">{comment.length}/{MAX_REVIEW_LENGTH}</span>
        </div>

        {save.isError && <div className="mt-4"><Alert tone="error">{errorMessage(save.error, t("reviews.saveFailed"))}</Alert></div>}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {review && (
            <Button
              tone="danger"
              disabled={save.isPending}
              className="me-auto"
              onClick={() => (confirmDelete ? send(null, t("reviews.deleted")) : setConfirmDelete(true))}
            >
              {confirmDelete ? t("reviews.deleteConfirm") : t("reviews.delete")}
            </Button>
          )}
          <Button tone="soft" disabled={save.isPending} onClick={onClose}>{t("common.cancel")}</Button>
          <Button type="submit" disabled={save.isPending}>{save.isPending ? t("reviews.saving") : t("reviews.save")}</Button>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}

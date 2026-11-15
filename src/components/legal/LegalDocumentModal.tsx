import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLegalDocument } from "../../lib/legalApi";

type Props = {
  /** Document to show; `null` closes the modal. */
  slug: string | null;
  onClose: () => void;
};

const formatDate = (iso: string, locale: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" });

/**
 * Shows a legal document over the current page, so a half-filled form is not
 * lost. Rendered in a portal, so it never sits inside a <label> or <form>.
 */
const LegalDocumentModal: React.FC<Props> = ({ slug, onClose }) => {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const { data: doc, isLoading, isError, refetch } = useLegalDocument(slug);

  useEffect(() => {
    if (!slug) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [slug, onClose]);

  if (!slug) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-gray-900">
              {doc?.title ?? t("common.loading")}
            </h2>
            {doc && (
              <p className="mt-0.5 text-xs text-gray-500">
                {t("legal.meta", { version: doc.version, date: formatDate(doc.effective_date, i18n.resolvedLanguage ?? "en") })}
              </p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          {isLoading && (
            <div className="space-y-3" aria-busy="true">
              {[100, 92, 96, 70].map((w) => (
                <div key={w} className="h-3 animate-pulse rounded bg-gray-100" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}
          {isError && (
            <div className="text-sm text-gray-600">
              <p>{t("legal.loadFailed")}</p>
              <button type="button" onClick={() => refetch()} className="mt-2 font-semibold text-blue-600 hover:underline">
                {t("common.tryAgain")}
              </button>
            </div>
          )}
          {doc && (
            // Content is admin-written rich text, sanitised by the backend on save.
            <div className="legal-content" dangerouslySetInnerHTML={{ __html: doc.content }} />
          )}
        </div>

        <div className="flex justify-end border-t border-gray-100 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
          >
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LegalDocumentModal;

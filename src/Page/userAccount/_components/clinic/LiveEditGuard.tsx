import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LiveEditContext } from "./liveEdit";
import { Button } from "../../../../components/common/ui";

/** Asks once before an edit that hides a live clinic until it is re-approved. */
export default function LiveEditGuard({ isLive, children }: { isLive: boolean; children: ReactNode }) {
  const { t } = useTranslation();
  const [pending, setPending] = useState<(() => void) | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!pending) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPending(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pending]);

  const guard = (edit: () => void) => (isLive ? setPending(() => edit) : edit());

  return (
    <LiveEditContext value={guard}>
      {children}
      {pending &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(e) => e.target === e.currentTarget && setPending(null)}
          >
            <div role="alertdialog" aria-modal="true" aria-labelledby="live-edit-title" aria-describedby="live-edit-text"
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <EyeOff size={22} />
              </span>
              <h2 id="live-edit-title" className="text-lg font-bold text-gray-900">{t("clinic.liveEdit.title")}</h2>
              <p id="live-edit-text" className="mt-1.5 text-sm leading-relaxed text-gray-600">{t("clinic.liveEdit.text")}</p>
              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={() => setPending(null)}
                  className="cursor-pointer rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                >
                  {t("common.cancel")}
                </button>
                <Button
                  onClick={() => {
                    pending();
                    setPending(null);
                  }}
                >
                  {t("clinic.liveEdit.confirm")}
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </LiveEditContext>
  );
}

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Check, Globe, X } from "lucide-react";
import { changeLanguage } from "../../i18n";
import { useLanguages } from "../../i18n/useLanguages";

/** Globe button that opens the "Select Preferred Language" dialog. */
const LanguagePicker = () => {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const { languages } = useLanguages();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  const selected = i18n.language;
  const selectedLabel = languages.find((l) => l.code === selected)?.label ?? selected.toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = async (code: string) => {
    setOpen(false);
    if (code !== selected) await changeLanguage(code);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t("language.button")}: ${selectedLabel}`}
        className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-primary"
      >
        <Globe size={18} className="shrink-0" />
        <span className="uppercase">{selected.split("-")[0]}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <h2 id={titleId} className="text-xl font-semibold text-gray-900 sm:text-2xl">
                  {t("language.title")}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("common.close")}
                  className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={26} />
                </button>
              </div>

              <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
                {languages.map((lang) => {
                  const isSelected = lang.code === selected;
                  return (
                    <li key={lang.code}>
                      <button
                        type="button"
                        lang={lang.code}
                        onClick={() => pick(lang.code)}
                        aria-current={isSelected ? "true" : undefined}
                        title={lang.translated ? undefined : t("language.notTranslated")}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-3 text-start text-base transition hover:bg-gray-50 ${
                          isSelected ? "font-medium text-gray-900" : "text-gray-600"
                        } ${lang.translated ? "" : "opacity-60"}`}
                      >
                        <span className={isSelected ? "underline underline-offset-4" : ""}>{lang.label}</span>
                        {isSelected && <Check size={16} className="shrink-0 text-emerald-500" aria-label={t("language.current")} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default LanguagePicker;

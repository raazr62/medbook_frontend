import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Props = {
  /** Id of the heading inside. */
  labelledBy: string;
  onClose: () => void;
  /** While something is being sent, Escape does nothing. */
  isBusy?: boolean;
  className?: string;
  children: ReactNode;
};

/** A window above the page: keeps the focus inside, closes with Escape. */
export default function Dialog({ labelledBy, onClose, isBusy, className = "max-w-lg overflow-y-auto p-6 sm:p-8", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector<HTMLInputElement>("input:checked")?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault();
        if (!isBusy) onClose();
      }}
      className={`m-auto max-h-[92vh] w-[calc(100%-2rem)] rounded-3xl bg-white shadow-2xl backdrop:bg-black/50 ${className}`}
    >
      {children}
    </dialog>,
    document.body
  );
}

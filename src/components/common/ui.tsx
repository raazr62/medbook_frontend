/** Small building blocks of the clinic portal and the booking pages. */
import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export const Card = ({ title, text, action, children }: {
  title?: string;
  text?: string;
  action?: ReactNode;
  children?: ReactNode;
}) => (
  <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-xs sm:p-6">
    {(title || action) && (
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {title && <h2 className="text-base font-bold text-gray-900 sm:text-lg">{title}</h2>}
          {text && <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">{text}</p>}
        </div>
        {action}
      </header>
    )}
    {children}
  </section>
);

const TONES = {
  primary: "bg-sky-500 text-white hover:bg-sky-600",
  success: "bg-emerald-600 text-white hover:bg-emerald-700",
  soft: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  danger: "bg-red-50 text-red-700 hover:bg-red-100",
};

export const Button = ({ tone = "primary", className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: keyof typeof TONES;
}) => (
  <button
    type="button"
    {...props}
    className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${TONES[tone]} ${className}`}
  />
);

export const Alert = ({ tone, children }: { tone: "error" | "success"; children: ReactNode }) => (
  <p
    role={tone === "error" ? "alert" : "status"}
    className={`flex items-start gap-2 rounded-2xl border p-3.5 text-sm ${
      tone === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"
    }`}
  >
    {tone === "error" ? <AlertCircle size={17} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={17} className="mt-0.5 shrink-0" />}
    <span className="min-w-0 break-words">{children}</span>
  </p>
);

export const EmptyState = ({ icon, title, text, children }: {
  icon: ReactNode;
  title: string;
  text?: string;
  children?: ReactNode;
}) => (
  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-200 px-4 py-10 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">{icon}</span>
    <p className="text-sm font-semibold text-gray-900">{title}</p>
    {text && <p className="max-w-sm text-xs text-gray-500">{text}</p>}
    {children}
  </div>
);

export const Skeleton = ({ rows = 2 }: { rows?: number }) => (
  <div className="space-y-4" aria-busy="true">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="h-36 animate-pulse rounded-3xl bg-gray-100" />
    ))}
  </div>
);

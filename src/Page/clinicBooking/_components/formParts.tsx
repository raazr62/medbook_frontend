import type { ReactNode } from "react";
import FormField from "../../../components/form/FormField";
import { inputClassName } from "../../../components/form/inputClassName";
import type { BookingValues } from "./bookingModel";

/** What every step of the booking form gets. */
export type StepProps = {
  values: BookingValues;
  set: <K extends keyof BookingValues>(field: K, value: BookingValues[K]) => void;
  /** The error of a field, as text. */
  message: (field: keyof BookingValues) => string | undefined;
};

export type TextName = {
  [K in keyof BookingValues]: BookingValues[K] extends string ? (string extends BookingValues[K] ? K : never) : never;
}[keyof BookingValues];

export const Section = ({ title, text, children }: { title: string; text?: string; children: ReactNode }) => (
  <section className="border-t border-gray-100 py-7 first-of-type:border-t-0 first-of-type:pt-0">
    <h2 className="text-base font-bold text-gray-800">{title}</h2>
    {text && <p className="mt-1 max-w-xl text-sm leading-relaxed text-gray-500">{text}</p>}
    <div className="mt-5 space-y-4">{children}</div>
  </section>
);

export const Problem = ({ children }: { children?: ReactNode }) =>
  children ? <p role="alert" className="text-xs text-red-500">{children}</p> : null;

type TextProps = StepProps & { name: TextName; label: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "onChange">;

export const TextInput = ({ values, set, message, name, label, ...props }: TextProps) => (
  <FormField label={label} error={message(name)}>
    {(id) => (
      <input
        id={id}
        value={values[name]}
        onChange={(e) => set(name, e.target.value)}
        aria-invalid={Boolean(message(name))}
        className={inputClassName(Boolean(message(name)))}
        {...props}
      />
    )}
  </FormField>
);

type SelectProps<K extends keyof BookingValues> = StepProps & {
  name: K;
  label: string;
  /** Shown for "no answer". */
  empty?: string;
  options: { value: string; label: string }[];
};

export const SelectInput = <K extends keyof BookingValues>({ values, set, name, label, empty, options }: SelectProps<K>) => (
  <FormField label={label}>
    {(id) => (
      <select
        id={id}
        value={String(values[name])}
        onChange={(e) => set(name, e.target.value as BookingValues[K])}
        className={inputClassName(false, "cursor-pointer bg-white")}
      >
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    )}
  </FormField>
);

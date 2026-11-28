import { Check } from "lucide-react";

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onChange: (selected: T[]) => void;
  error?: string;
};

/** Pick several options by tapping them. */
export default function ChoicePills<T extends string>({ label, options, selected, onChange, error }: Props<T>) {
  const toggle = (value: T) =>
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
  return (
    <fieldset>
      <legend className="mb-1.5 block text-sm font-medium text-gray-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isOn = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isOn}
              onClick={() => toggle(option.value)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                isOn ? "border-sky-300 bg-sky-50 text-sky-800" : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {isOn && <Check size={13} className="shrink-0" />}
              {option.label}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </fieldset>
  );
}

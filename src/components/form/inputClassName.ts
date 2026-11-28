/** Shared input styling; red border when the field has an error. */
export const inputClassName = (hasError?: boolean, extra = "") =>
  `w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
    hasError ? "border-red-500" : "border-gray-300"
  } ${extra}`.trim();

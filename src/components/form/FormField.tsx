import React, { useId } from "react";

type FormFieldProps = {
  label: string;
  error?: string;
  /** Receives the generated id so the label is linked to the input. */
  children: (id: string) => React.ReactNode;
};

/** Label + input + error message, laid out consistently. */
const FormField: React.FC<FormFieldProps> = ({ label, error, children }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children(id)}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default FormField;

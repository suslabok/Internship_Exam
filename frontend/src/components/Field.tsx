import type { ChangeEvent, ElementType, InputHTMLAttributes } from "react";

export type FieldChange = ChangeEvent<
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
>;

// All normal input props, plus our own
interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: string;
  name: string;
  error?: string;
  as?: "input" | "textarea" | "select";
  rows?: number;
  onChange: (event: FieldChange) => void;
}

// Label + input + error message. Use "as" for a textarea or select.
export default function Field({ label, name, error, as = "input", ...props }: FieldProps) {
  const Tag = as as ElementType;
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-medium">{label}</label>
      <Tag
        id={name}
        name={name}
        className="input"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

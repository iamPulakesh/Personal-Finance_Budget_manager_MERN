// Dropdown with a label and error message.

import { useId } from "react";
import { FormField } from "./FormField.jsx";

export function Select({ label, error, options, placeholder, ...selectProps }) {
  const id = useId();

  return (
    <FormField id={id} label={label} error={error}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...selectProps}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(({ value, label: optionLabel }) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </FormField>
  );
}

// Text input with a label and error message.

import { useId } from "react";
import { FormField } from "./FormField.jsx";

export function Input({ label, error, ...inputProps }) {
  const id = useId();

  return (
    <FormField id={id} label={label} error={error}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
    </FormField>
  );
}

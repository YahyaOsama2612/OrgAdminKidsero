import { useEffect, useRef } from "react";

// Use inside AddPage children: clears `field` when `watchField` changes
// (e.g. city when the country changes). Skips the first render (edit mode).
export function ClearOnChange({ form, watchField, field }) {
  const value = form.watch(watchField);
  const first = useRef(true);
  const { setValue } = form;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setValue(field, "");
  }, [value, field, setValue]);
  return null;
}

// Error line under a custom editor (Controller fieldState.error)
export function FieldError({ error }) {
  if (!error) return null;
  return (
    <p className="text-destructive text-xs mt-1">
      {error.message || "This field is required"}
    </p>
  );
}

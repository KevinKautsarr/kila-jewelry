"use client";

import { createContext, useContext, useId, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required?: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldContext() {
  return useContext(FieldContext);
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  errorAlert?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

export default function Field({
  label,
  hint,
  error,
  errorAlert = false,
  required = false,
  id,
  className = "",
  children,
}: FieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <FieldContext.Provider
      value={{
        id: fieldId,
        describedBy,
        invalid: Boolean(error),
        required,
      }}
    >
      <div className={className}>
        <label
          htmlFor={fieldId}
          className="block text-label uppercase text-muted"
        >
          {label}
        </label>

        <div className="mt-2">{children}</div>

        {hint && (
          <p id={hintId} className="mt-1.5 text-xs text-subtle">
            {hint}
          </p>
        )}

        {error && (
          <p
            id={errorId}
            role={errorAlert ? "alert" : undefined}
            className="mt-2 flex items-center gap-1.5 text-sm text-danger"
          >
            <AlertCircle
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              strokeWidth={1.75}
            />
            <span>{error}</span>
          </p>
        )}
      </div>
    </FieldContext.Provider>
  );
}

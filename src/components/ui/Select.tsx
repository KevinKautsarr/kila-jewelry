"use client";

import type { SelectHTMLAttributes } from "react";
import { useFieldContext } from "@/src/components/ui/Field";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export default function Select({
  className = "",
  children,
  ...props
}: SelectProps) {
  const field = useFieldContext();

  const id = props.id ?? field?.id;
  const required = props.required ?? field?.required;
  const invalid =
    props["aria-invalid"] !== undefined ? Boolean(props["aria-invalid"]) : field?.invalid ?? false;
  const describedBy =
    [props["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") ||
    undefined;

  return (
    <select
      id={id}
      required={required}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={[
        "h-12 w-full border bg-transparent px-4 text-sm text-foreground outline-none transition-colors duration-[var(--duration-fast)] focus:border-strong disabled:cursor-not-allowed disabled:opacity-50",
        invalid ? "border-danger" : "border-control",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </select>
  );
}

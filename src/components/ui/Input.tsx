"use client";

import type { InputHTMLAttributes } from "react";
import { useFieldContext } from "@/src/components/ui/Field";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className = "", ...props }: InputProps) {
  const field = useFieldContext();

  const id = props.id ?? field?.id;
  const required = props.required ?? field?.required;
  const invalid =
    props["aria-invalid"] !== undefined ? Boolean(props["aria-invalid"]) : field?.invalid ?? false;
  const describedBy =
    [props["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") ||
    undefined;

  return (
    <input
      id={id}
      required={required}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={[
        "h-12 w-full border bg-transparent px-4 text-sm text-foreground outline-none transition-colors duration-[var(--duration-fast)] placeholder:text-subtle focus:border-strong disabled:cursor-not-allowed disabled:opacity-50",
        invalid ? "border-danger" : "border-control",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}

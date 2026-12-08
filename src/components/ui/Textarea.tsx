"use client";

import type { TextareaHTMLAttributes } from "react";
import { useFieldContext } from "@/src/components/ui/Field";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export default function Textarea({ className = "", ...props }: TextareaProps) {
  const field = useFieldContext();

  const id = props.id ?? field?.id;
  const required = props.required ?? field?.required;
  const invalid =
    props["aria-invalid"] !== undefined ? Boolean(props["aria-invalid"]) : field?.invalid ?? false;
  const describedBy =
    [props["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") ||
    undefined;

  return (
    <textarea
      id={id}
      required={required}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={[
        "w-full resize-none border bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors duration-[var(--duration-fast)] placeholder:text-subtle focus:border-strong disabled:cursor-not-allowed disabled:opacity-50",
        invalid ? "border-danger" : "border-control",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}

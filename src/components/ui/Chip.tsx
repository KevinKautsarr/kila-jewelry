import Link from "next/link";
import type { ReactNode } from "react";

interface FilterChipProps {
  variant: "filter";
  href: string;
  active?: boolean;
  className?: string;
  children: ReactNode;
}

interface ChoiceChipProps {
  variant: "choice";
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export type ChipProps = FilterChipProps | ChoiceChipProps;

export default function Chip(props: ChipProps) {
  const { active = false, className = "", children } = props;

  const classes = [
    "inline-flex h-10 items-center border px-4 text-label uppercase transition-colors duration-[var(--duration-fast)]",
    active
      ? "border-accent bg-accent text-background"
      : "border-control text-muted hover:border-accent/60 hover:text-foreground",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (props.variant === "filter") {
    return (
      <Link
        href={props.href}
        aria-current={active ? "true" : undefined}
        className={classes}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      aria-pressed={active}
      className={classes}
    >
      {children}
    </button>
  );
}

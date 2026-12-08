import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";

interface BaseIconButtonProps {
  label: string;
  badge?: number;
  className?: string;
  children: ReactNode;
}

type IconButtonAsButton = BaseIconButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseIconButtonProps> & {
    href?: undefined;
    ref?: Ref<HTMLButtonElement>;
  };

type IconButtonAsLink = BaseIconButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseIconButtonProps> & {
    href: string;
    ref?: Ref<HTMLAnchorElement>;
  };

export type IconButtonProps = IconButtonAsButton | IconButtonAsLink;

export default function IconButton(props: IconButtonProps) {
  const { label, badge, className = "", children, ...rest } = props;

  const hasBadge = typeof badge === "number" && badge > 0;
  const computedLabel = hasBadge ? `${label}, ${badge} item` : label;

  const classes = [
    "relative inline-flex h-11 w-11 items-center justify-center text-foreground transition-colors duration-[var(--duration-fast)] hover:text-accent",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const badgeNode = hasBadge ? (
    <span
      aria-hidden="true"
      className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-label text-background"
    >
      {badge}
    </span>
  ) : null;

  if (typeof props.href === "string") {
    const { href, ...linkRest } = rest as Omit<
      IconButtonAsLink,
      keyof BaseIconButtonProps
    >;
    return (
      <Link href={href} aria-label={computedLabel} className={classes} {...linkRest}>
        {children}
        {badgeNode}
      </Link>
    );
  }

  const { type = "button", ...buttonRest } = rest as Omit<
    IconButtonAsButton,
    keyof BaseIconButtonProps
  >;

  return (
    <button
      type={type}
      aria-label={computedLabel}
      className={classes}
      {...buttonRest}
    >
      {children}
      {badgeNode}
    </button>
  );
}

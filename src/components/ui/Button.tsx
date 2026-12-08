import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border border-accent bg-accent font-medium text-background hover:border-accent-hover hover:bg-accent-hover",
  secondary:
    "border border-strong text-foreground hover:border-accent hover:text-accent",
  ghost: "text-foreground hover:text-accent",
  link: "text-muted underline underline-offset-4 hover:text-accent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-sm",
};

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButtonProps = BaseButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    href?: undefined;
  };

type ButtonAsLinkProps = BaseButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps> & {
    href: string;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

export function buttonClassName({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  return [
    "inline-flex items-center justify-center gap-2 tracking-wide transition-colors duration-[var(--duration-fast)] disabled:cursor-not-allowed disabled:opacity-50",
    variantClasses[variant],
    variant === "link" ? "" : sizeClasses[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    className = "",
    children,
    ...rest
  } = props;

  const classes = buttonClassName({ variant, size, fullWidth, className });

  if (typeof props.href === "string") {
    const { href, ...linkRest } = rest as Omit<
      ButtonAsLinkProps,
      keyof BaseButtonProps
    >;
    return (
      <Link href={href} className={classes} {...linkRest}>
        {children}
      </Link>
    );
  }

  const {
    type = "button",
    disabled,
    ...buttonRest
  } = rest as Omit<ButtonAsButtonProps, keyof BaseButtonProps>;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...buttonRest}
    >
      {loading && (
        <Loader2
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin"
          strokeWidth={1.75}
        />
      )}
      {children}
    </button>
  );
}

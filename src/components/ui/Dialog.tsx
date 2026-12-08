"use client";

import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { DURATION_BASE, EASE_OUT } from "@/src/lib/motion";
import IconButton from "@/src/components/ui/IconButton";

export type DialogSide = "center" | "right" | "bottom";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  hideHeader?: boolean;
  side?: DialogSide;
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  children: ReactNode;
}

export default function Dialog({
  open,
  onClose,
  title,
  hideHeader = false,
  side = "center",
  initialFocusRef,
  className = "",
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) {
        dialog.showModal();
      }
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const raf = requestAnimationFrame(() => {
        if (initialFocusRef?.current) {
          initialFocusRef.current.focus();
        } else {
          closeButtonRef.current?.focus();
        }
      });

      return () => {
        cancelAnimationFrame(raf);
        document.body.style.overflow = previousOverflow;
        if (dialog.open) {
          dialog.close();
        }
        triggerRef.current?.focus();
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, initialFocusRef]);

  const containerClasses =
    side === "right"
      ? "items-stretch justify-end p-0"
      : side === "bottom"
        ? "items-end justify-center p-0 sm:p-6"
        : "items-center justify-center p-4 sm:p-6";

  const panelDefaultClasses =
    side === "right"
      ? "flex h-full w-full max-w-md flex-col border-l border-subtle bg-surface-2 text-foreground"
      : side === "bottom"
        ? "w-full max-w-xl border-t border-subtle bg-surface-2 text-foreground sm:border"
        : "w-full max-w-lg border border-subtle bg-surface-2 text-foreground";

  const motionInitial = prefersReducedMotion
    ? { opacity: 0 }
    : side === "right"
      ? { x: "100%", opacity: 1 }
      : side === "bottom"
        ? { y: 24, opacity: 0 }
        : { scale: 0.97, opacity: 0 };

  const motionAnimate = prefersReducedMotion
    ? { opacity: 1 }
    : side === "right"
      ? { x: 0, opacity: 1 }
      : side === "bottom"
        ? { y: 0, opacity: 1 }
        : { scale: 1, opacity: 1 };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-0 h-screen max-h-none w-screen max-w-none bg-transparent p-0 text-foreground backdrop:bg-overlay backdrop:backdrop-blur-sm open:flex"
    >
      {open && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
          className={`flex h-full w-full ${containerClasses}`}
        >
          <motion.div
            initial={motionInitial}
            animate={motionAnimate}
            transition={{
              duration: prefersReducedMotion ? 0.01 : DURATION_BASE,
              ease: EASE_OUT,
            }}
            className={`${panelDefaultClasses} ${className}`.trim()}
          >
            {hideHeader ? (
              <h2 id={titleId} className="sr-only">
                {title}
              </h2>
            ) : (
              <div className="flex items-center justify-between border-b border-subtle px-6 py-4">
                <h2 id={titleId} className="font-serif text-xl text-foreground">
                  {title}
                </h2>
                <IconButton
                  ref={closeButtonRef}
                  label={`Tutup ${title}`}
                  onClick={onClose}
                  className="-mr-2 text-muted"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </IconButton>
              </div>
            )}

            {children}
          </motion.div>
        </div>
      )}
    </dialog>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { User } from "lucide-react";

export default function AuthMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (status === "loading") {
    return <div className="h-11 w-11" />;
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm text-foreground transition-opacity hover:text-accent"
      >
        Masuk
      </Link>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Menu akun"
        className="flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-accent"
      >
        <User aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-3 w-48 border border-subtle bg-surface/95 backdrop-blur-md">
          <p className="truncate px-4 py-3 text-sm text-accent">
            {session.user.name}
          </p>
          <Link
            href="/akun"
            onClick={() => setOpen(false)}
            className="block border-t border-subtle px-4 py-3 text-sm text-foreground transition-colors hover:bg-surface-2 hover:text-accent"
          >
            Akun Saya
          </Link>
          <Link
            href="/pesanan-saya"
            onClick={() => setOpen(false)}
            className="block border-t border-subtle px-4 py-3 text-sm text-foreground transition-colors hover:bg-surface-2 hover:text-accent"
          >
            Pesanan Saya
          </Link>
          {session.user.role === "admin" && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block border-t border-subtle px-4 py-3 text-sm text-foreground transition-colors hover:bg-surface-2 hover:text-accent"
            >
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              signOut({ redirectTo: "/" });
            }}
            className="block w-full border-t border-subtle px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-surface-2 hover:text-accent"
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

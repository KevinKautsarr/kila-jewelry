"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/src/context/CartContext";
import { useWishlist } from "@/src/context/WishlistContext";
import { DURATION_FAST, EASE_OUT } from "@/src/lib/motion";
import Wordmark from "@/src/components/Wordmark";
import AuthMenu from "@/src/components/AuthMenu";
import SearchModal from "@/src/components/SearchModal";
import IconButton from "@/src/components/ui/IconButton";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/katalog", label: "Katalog" },
  { href: "/lacak-pesanan", label: "Lacak Pesanan" },
  { href: "/tentang", label: "Tentang" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();
  const { totalWishlist } = useWishlist();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);

  const isActiveLink = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const raf = requestAnimationFrame(() => {
      firstMobileLinkRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        requestAnimationFrame(() => {
          menuButtonRef.current?.focus();
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled || mobileMenuOpen
          ? "border-b border-subtle bg-background/85 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-10">
        <div className="flex items-center gap-4">
          <IconButton
            ref={menuButtonRef}
            label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="sm:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            )}
          </IconButton>

          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex min-h-11 items-center"
          >
            <Wordmark className="h-7" />
          </Link>
        </div>

        <ul className="hidden items-center gap-10 text-sm text-muted sm:flex">
          {navLinks.map((link) => {
            const active = isActiveLink(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`pb-1 transition-colors ${
                    active
                      ? "border-b border-accent text-foreground"
                      : "text-muted hover:text-accent"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <IconButton
            label="Cari produk"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
          >
            <Search aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
          </IconButton>

          <IconButton href="/wishlist" label="Wishlist" badge={totalWishlist}>
            <Heart aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
          </IconButton>

          <IconButton
            label="Keranjang"
            badge={totalItems}
            onClick={() => {
              setMobileMenuOpen(false);
              openDrawer();
            }}
          >
            <ShoppingBag
              aria-hidden="true"
              className="h-5 w-5"
              strokeWidth={1.5}
            />
          </IconButton>

          <AuthMenu />
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: DURATION_FAST, ease: EASE_OUT }}
            className="overflow-hidden border-t border-subtle bg-surface/95 backdrop-blur-md sm:hidden"
          >
            <ul className="flex flex-col divide-y divide-white/10 px-6 py-2">
              {navLinks.map((link, index) => {
                const active = isActiveLink(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      ref={index === 0 ? firstMobileLinkRef : undefined}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block py-4 text-sm tracking-wide transition-colors ${
                        active
                          ? "text-accent"
                          : "text-muted hover:text-accent"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

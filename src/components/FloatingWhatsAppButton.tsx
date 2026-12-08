"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export default function FloatingWhatsAppButton() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const hiddenRoute =
    pathname.startsWith("/checkout") || pathname.startsWith("/admin");

  useEffect(() => {
    if (!whatsappNumber || hiddenRoute) return;

    const onScroll = () => {
      setVisible(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [whatsappNumber, hiddenRoute]);

  if (!whatsappNumber || hiddenRoute || !visible) {
    return null;
  }

  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Halo KILA, saya ingin bertanya tentang koleksi perhiasan."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp"
      className="fixed bottom-20 right-4 z-30 flex h-13 w-13 items-center justify-center border border-accent bg-accent text-background shadow-lg transition-colors duration-[var(--duration-fast)] hover:border-accent-hover hover:bg-accent-hover sm:bottom-6 sm:right-6"
    >
      <MessageCircle aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
    </a>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import Dialog from "@/src/components/ui/Dialog";
import IconButton from "@/src/components/ui/IconButton";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean)));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);

  const safeIndex = activeIndex < uniqueImages.length ? activeIndex : 0;
  const activeImage = uniqueImages[safeIndex];

  useEffect(() => {
    if (!isZoomed || uniqueImages.length <= 1) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % uniqueImages.length);
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + uniqueImages.length) % uniqueImages.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomed, uniqueImages.length]);

  if (!activeImage) return null;

  return (
    <div>
      <div className="group relative aspect-square overflow-hidden border border-subtle bg-surface">
        <button
          type="button"
          onClick={() => setIsZoomed(true)}
          aria-label={`Perbesar gambar ${productName}`}
          className="relative h-full w-full cursor-zoom-in"
        >
          <Image
            src={activeImage}
            alt={`${productName} — tampak ${safeIndex + 1}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            priority
          />
          <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 border border-white/20 bg-overlay px-3 py-1.5 text-xs text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.5} />
            Perbesar
          </span>
        </button>
      </div>

      {uniqueImages.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {uniqueImages.map((src, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={src}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Lihat foto ${index + 1} ${productName}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative aspect-square overflow-hidden border bg-surface transition-colors ${
                  isActive
                    ? "border-accent"
                    : "border-control opacity-60 hover:opacity-100"
                }`}
              >
                <Image
                  src={src}
                  alt={`${productName} thumbnail ${index + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      <Dialog
        open={isZoomed}
        onClose={() => setIsZoomed(false)}
        title={`Galeri ${productName}`}
        hideHeader
        side="center"
        initialFocusRef={lightboxCloseRef}
        className="relative flex h-[85vh] w-full max-w-4xl items-center justify-center p-4 sm:p-8"
      >
        <IconButton
          ref={lightboxCloseRef}
          label="Tutup pratinjau"
          onClick={() => setIsZoomed(false)}
          className="absolute right-4 top-4 z-10 border border-strong bg-surface/80"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </IconButton>

        {uniqueImages.length > 1 && (
          <>
            <IconButton
              label="Foto sebelumnya"
              onClick={() =>
                setActiveIndex(
                  (i) => (i - 1 + uniqueImages.length) % uniqueImages.length
                )
              }
              className="absolute left-4 z-10 border border-strong bg-surface/80"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
            </IconButton>
            <IconButton
              label="Foto berikutnya"
              onClick={() =>
                setActiveIndex((i) => (i + 1) % uniqueImages.length)
              }
              className="absolute right-4 z-10 border border-strong bg-surface/80"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
            </IconButton>
          </>
        )}

        <div className="relative h-full w-full">
          <Image
            src={activeImage}
            alt={productName}
            fill
            sizes="90vw"
            className="object-contain"
            priority
          />
        </div>
      </Dialog>
    </div>
  );
}

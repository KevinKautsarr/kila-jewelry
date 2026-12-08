"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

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

  const safeIndex = activeIndex < uniqueImages.length ? activeIndex : 0;
  const activeImage = uniqueImages[safeIndex];

  useEffect(() => {
    if (!isZoomed) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsZoomed(false);
      } else if (event.key === "ArrowRight" && uniqueImages.length > 1) {
        setActiveIndex((i) => (i + 1) % uniqueImages.length);
      } else if (event.key === "ArrowLeft" && uniqueImages.length > 1) {
        setActiveIndex((i) => (i - 1 + uniqueImages.length) % uniqueImages.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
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

      {isZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeri ${productName}`}
          onClick={() => setIsZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setIsZoomed(false)}
            aria-label="Tutup pratinjau"
            className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center border border-strong text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>

          {uniqueImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setActiveIndex(
                    (i) => (i - 1 + uniqueImages.length) % uniqueImages.length
                  );
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-6 flex h-11 w-11 items-center justify-center border border-strong text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setActiveIndex((i) => (i + 1) % uniqueImages.length);
                }}
                aria-label="Foto berikutnya"
                className="absolute right-6 flex h-11 w-11 items-center justify-center border border-strong text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </>
          )}

          <div
            className="relative h-[80vh] w-full max-w-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={activeImage}
              alt={productName}
              fill
              sizes="90vw"
              className="object-contain"
              priority
            />
          </div>
        </div>
      )}
    </div>
  );
}

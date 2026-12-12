"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type GalleryImage = { src: string; alt: string; width: number; height: number };

/** Masonry-style photo grid with a native <dialog> lightbox (Esc, arrow keys, swipe-free buttons). */
export function GalleryGrid({ images, label }: { images: GalleryImage[]; label: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  const current = index === null ? null : images[index];

  return (
    <>
      <ul className="columns-2 gap-2 sm:gap-3 md:columns-3 lg:columns-4 [&>li]:mb-2 sm:[&>li]:mb-3">
        {images.map((img, i) => (
          <li key={img.src} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => open(i)}
              className="group block w-full overflow-hidden rounded-lg bg-sage"
              aria-label={`Open photo ${i + 1} of ${images.length} in ${label}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                sizes="(min-width: 1024px) 24vw, (min-width: 768px) 32vw, 50vw"
                quality={70}
                className="h-auto w-full transition-transform duration-200 ease-snap group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={label}
        onClick={(e) => e.target === dialogRef.current && close()}
        className="m-auto h-dvh max-h-none w-dvw max-w-none bg-ink/95 p-0 text-white backdrop:bg-ink/80"
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3 text-sm sm:px-6">
              <p aria-live="polite">
                {index! + 1} / {images.length}
              </p>
              <button type="button" onClick={close} className="flex size-11 items-center justify-center rounded-full border border-white/30 transition-colors duration-150 hover:bg-white hover:text-ink">
                <X className="size-5" aria-hidden />
                <span className="sr-only">Close</span>
              </button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                fill
                sizes="100vw"
                quality={80}
                className="object-contain"
              />
            </div>
            <div className="flex justify-center gap-3 px-4 py-4">
              <button type="button" onClick={() => step(-1)} className="flex size-12 items-center justify-center rounded-full border border-white/30 transition-colors duration-150 hover:bg-white hover:text-ink">
                <ChevronLeft className="size-5" aria-hidden />
                <span className="sr-only">Previous</span>
              </button>
              <button type="button" onClick={() => step(1)} className="flex size-12 items-center justify-center rounded-full border border-white/30 transition-colors duration-150 hover:bg-white hover:text-ink">
                <ChevronRight className="size-5" aria-hidden />
                <span className="sr-only">Next</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

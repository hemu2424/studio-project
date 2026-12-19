"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ImageAsset } from "./media";
export function Gallery({ images }: { images: (ImageAsset & { id: string })[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (selected === null) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight")
        setSelected((v) => (v === null ? null : (v + 1) % images.length));
      if (event.key === "ArrowLeft")
        setSelected((v) => (v === null ? null : (v - 1 + images.length) % images.length));
      if (event.key === "Tab") {
        event.preventDefault();
        const buttons = Array.from(
          document.querySelectorAll<HTMLButtonElement>(".lightbox button"),
        );
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = original;
      opener.current?.focus();
    };
  }, [selected, close, images.length]);
  return (
    <>
      <div className="gallery">
        {images.map((asset, index) => (
          <figure key={asset.id}>
            <button
              className="gallery-button"
              aria-label={`Enlarge ${asset.alt || `photograph ${index + 1}`}`}
              onClick={(event) => {
                opener.current = event.currentTarget;
                setSelected(index);
              }}
            >
              <Image
                src={asset.url}
                alt={asset.alt}
                width={asset.width}
                height={asset.height}
                sizes="(max-width: 500px) 100vw, 50vw"
              />
            </button>
          </figure>
        ))}
      </div>
      {selected !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer">
          <button
            className="icon-button lightbox-close"
            aria-label="Close viewer"
            onClick={close}
            ref={closeRef}
          >
            <X />
          </button>
          <Image
            src={images[selected].url}
            alt={images[selected].alt}
            width={images[selected].width}
            height={images[selected].height}
            sizes="90vw"
          />
          <div className="lightbox-controls">
            <button
              className="icon-button"
              aria-label="Previous photograph"
              onClick={() => setSelected((selected - 1 + images.length) % images.length)}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {selected + 1} / {images.length}
            </span>
            <button
              className="icon-button"
              aria-label="Next photograph"
              onClick={() => setSelected((selected + 1) % images.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

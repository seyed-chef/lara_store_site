"use client";

import Image from "next/image";
import { useState } from "react";
import { Close, Play, Zoom } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import { useModal } from "@/lib/use-modal";

export interface GalleryVideo {
  src: string;
  poster: string;
}

export function ProductGallery({
  images,
  name,
  video,
}: {
  images: string[];
  name: string;
  video?: GalleryVideo;
}) {
  const { chrome } = useShop();
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [zoomed, setZoomed] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const videoIndex = video ? images.length : -1;
  const showingVideo = active === videoIndex;

  // The lightbox is a dialog: trap focus, close on Escape, hand focus back.
  const setLightboxPanel = useModal(lightbox, () => setLightbox(false));

  return (
    <div className="grid gap-3 lg:grid-cols-[72px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto no-scrollbar lg:order-1 lg:flex-col lg:overflow-visible">
        {images.map((image, index) => (
          <button
            key={image + index}
            type="button"
            onClick={() => setActive(index)}
            data-cursor="cta"
            data-cursor-label={chrome.cursor.image}
            aria-label={`${chrome.pdp.viewImage} ${index + 1}`}
            aria-pressed={active === index}
            className={`relative aspect-square w-[64px] shrink-0 overflow-hidden rounded-[8px] border bg-surface transition-colors duration-150 lg:w-full ${
              active === index ? "border-signal" : "border-line-soft hover:border-line"
            }`}
          >
            <Image src={image} alt="" fill sizes="72px" className="object-cover" />
          </button>
        ))}
        {video && (
          <button
            type="button"
            onClick={() => setActive(videoIndex)}
            data-cursor="cta"
            data-cursor-label={chrome.pdp.playFilm}
            aria-label={chrome.pdp.playFilm}
            aria-pressed={showingVideo}
            className={`relative flex aspect-square w-[64px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] border bg-surface transition-colors duration-150 lg:w-full ${
              showingVideo ? "border-signal" : "border-line-soft hover:border-line"
            }`}
          >
            <Image src={video.poster} alt="" fill sizes="72px" className="object-cover opacity-50" />
            <Play className="relative h-4 w-4 text-white" />
          </button>
        )}
      </div>

      <div className="order-1 lg:order-2">
        <div
          className="group relative aspect-[4/5] overflow-hidden rounded-[14px] border border-line-soft bg-surface-2"
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;
            setOrigin(`${x}% ${y}%`);
          }}
          onMouseLeave={() => setZoomed(false)}
        >
          {showingVideo && video ? (
            <video
              key={video.src}
              src={video.src}
              poster={video.poster}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={() => setLightbox(true)}
              onMouseEnter={() => setZoomed(true)}
              data-cursor="product"
              data-cursor-label={chrome.pdp.viewImage}
              className="absolute inset-0 h-full w-full cursor-zoom-in"
              aria-label={chrome.pdp.openLarge}
            >
              <Image
                src={images[active] ?? images[0]}
                alt={`${name} — ${active + 1}`}
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover transition-transform duration-200 [transition-timing-function:var(--ease-out-soft)]"
                style={{ transform: zoomed ? "scale(1.6)" : "scale(1)", transformOrigin: origin }}
              />
            </button>
          )}

          <span className="pointer-events-none absolute end-3 bottom-3 flex items-center gap-1.5 rounded-[6px] border border-white/15 bg-black/60 px-2.5 py-1.5 text-[13px] text-white/90 backdrop-blur-sm">
            <Zoom className="h-3.5 w-3.5" />
            {chrome.pdp.zoom}
          </span>
        </div>
      </div>

      {lightbox && (
        <div
          ref={setLightboxPanel}
          role="dialog"
          aria-modal="true"
          aria-label={`${chrome.pdp.openLarge} — ${name}`}
          tabIndex={-1}
          className="fixed inset-0 z-[80] flex flex-col bg-black/95"
        >
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-[13px] text-white/80">{name}</p>
            <button
              type="button"
              onClick={() => setLightbox(false)}
              className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-white/20 text-white/80 transition-colors duration-150 hover:text-white"
              aria-label={chrome.pdp.closeLarge}
            >
              <Close className="h-4 w-4" />
            </button>
          </div>
          <div className="relative flex-1">
            <Image
              src={images[active] ?? images[0]}
              alt={name}
              fill
              sizes="100vw"
              className="object-contain p-4 md:p-10"
            />
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/icons";

export interface ShowcaseItem {
  slug: string;
  name: string;
  blurb: string;
  image: string;
  tag: string;
  price: string;
  compareAt?: string;
  save?: string;
  href: string;
}

const STEP_MS = 6500;

/**
 * The bundle block walks through the ready-made sets and the editorial
 * selection. It moves on by itself every few seconds with a thin progress
 * bar, and pauses while the visitor points at it, focuses inside it or
 * prefers reduced motion. Swipe and the index bars also move it.
 */
export function ShowcaseRotator({
  items,
  labels,
}: {
  items: ShowcaseItem[];
  labels: { cta: string; all: string; allHref: string; save: string };
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(false);
  const startX = useRef<number | null>(null);
  const count = items.length;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => setAuto(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!auto || paused || count <= 1) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setIndex((current) => (current + 1) % count);
      }
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [auto, paused, count]);

  const item = items[index];
  if (!item) return null;

  const step = (delta: number) => {
    setIndex((current) => (current + delta + count) % count);
  };

  return (
    <section className="shell">
      <div
        className="spotlight panel grid overflow-hidden bg-ink-soft lg:grid-cols-[1fr_0.9fr]"
        onPointerDown={(event) => {
          startX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          const start = startX.current;
          startX.current = null;
          if (start === null) return;
          const distance = event.clientX - start;
          if (Math.abs(distance) > 45) step(distance < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setPaused(true);
        }}
        onPointerLeave={() => {
          startX.current = null;
          setPaused(false);
        }}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div className="relative z-10 p-6 sm:p-8 md:p-12">
          <div key={item.slug} className="showcase-in">
            <p className="eyebrow">{item.tag}</p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,3vw,2.3rem)]">{item.name}</h2>
            <p className="mt-3 max-w-[420px] text-[15px] leading-[1.9] text-mist">{item.blurb}</p>
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-[24px] tabular-nums">{item.price}</span>
              {item.compareAt && (
                <>
                  <span className="text-[13px] text-dim line-through tabular-nums">{item.compareAt}</span>
                  {item.save && (
                    <span className="text-[13px] text-signal">
                      {labels.save} {item.save}
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={item.href} data-cursor-label={labels.cta} className="btn btn-primary group">
                {labels.cta}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link href={labels.allHref} data-cursor-label={labels.all} className="btn btn-ghost">
                {labels.all}
              </Link>
            </div>
          </div>

          {count > 1 && (
            <div className="mt-8 flex items-center gap-1">
              {items.map((entry, entryIndex) => {
                const current = entryIndex === index;
                return (
                  <button
                    key={entry.slug}
                    type="button"
                    onClick={() => setIndex(entryIndex)}
                    aria-label={entry.name}
                    data-cursor-label={labels.cta}
                    aria-current={current ? "true" : undefined}
                    className="h-6 px-1"
                  >
                    <span
                      className={`block h-[3px] overflow-hidden rounded-full transition-colors duration-200 ${
                        current ? "w-10 bg-line" : "w-4 bg-line hover:bg-dim"
                      }`}
                    >
                      {current && (
                        <span
                          key={`${index}-${auto ? "on" : "off"}`}
                          className={auto ? "dot-fill" : "block h-full w-full bg-signal"}
                          style={{ animationPlayState: paused ? "paused" : "running" }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative min-h-[260px] select-none overflow-hidden bg-surface-2">
          <div key={item.slug} className="showcase-img absolute inset-0">
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              draggable={false}
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

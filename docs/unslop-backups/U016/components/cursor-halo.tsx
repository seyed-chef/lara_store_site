"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";
import styles from "./cursor-companion.module.css";

export function CursorHalo({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  // The pointer position outlives route changes: after a click navigation the
  // mouse has not moved, so the chip must re-read the new page from this point.
  const last = useRef({ x: 0, y: 0, has: false });

  useEffect(() => {
    const el = ref.current;
    const caption = label.current;
    if (!el || !caption) return;
    const off = /^\/(fa|en)\/(checkout|payment|login|register|admin)(\/|$)/.test(pathname ?? "");
    if (off) {
      delete el.dataset.live;
      return;
    }
    const media = matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, width = 0;
    let card: HTMLElement | null = null;
    const resetCard = () => {
      if (!card) return;
      card.removeAttribute("data-pointer");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card = null;
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete el.dataset.live;
      delete el.dataset.press;
      resetCard();
    };
    const paint = () => {
      x += (tx - x) * 0.32;
      y += (ty - y) * 0.32;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame = Math.abs(x - tx) + Math.abs(y - ty) > 0.25 ? requestAnimationFrame(paint) : 0;
    };
    // Place the chip for a pointer at cx/cy and read whatever sits under it.
    // Both a real pointer move and a layout change (scroll, new route) use this.
    const place = (cx: number, cy: number) => {
      const target = document.elementFromPoint(cx, cy);
      if (!media.matches || !(target instanceof Element) || target.closest("input,textarea,select,[contenteditable]:not([contenteditable=false]),:disabled,[aria-disabled=true],[data-cursor=disabled]")) return hide();
      const nextCard = target.closest<HTMLElement>("[data-tilt],.spotlight");
      if (nextCard !== card) { resetCard(); card = nextCard; }
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (cx - r.left) / (r.width || 1), py = (cy - r.top) / (r.height || 1);
        card.dataset.pointer = "";
        card.style.setProperty("--px", `${px * 100}%`);
        card.style.setProperty("--py", `${py * 100}%`);
        if (card.hasAttribute("data-tilt")) {
          card.style.setProperty("--rx", `${(0.5 - py) * 4}deg`);
          card.style.setProperty("--ry", `${(px - 0.5) * 4}deg`);
        }
      }
      const action = target.closest<HTMLElement>("[data-cursor],a,button,summary,[role=button]");
      // Explicit label first; icon-only controls fall back to their aria-label,
      // so links with visible text do not repeat their whole caption.
      const text = target.closest("form")
        ? ""
        : action?.dataset.cursorLabel ??
          (action && !action.textContent?.trim() ? action.getAttribute("aria-label") ?? "" : "");
      if (caption.textContent !== text) { caption.textContent = text; width = el.offsetWidth; }
      el.dataset.kind = text ? "caption" : action ? "action" : "idle";
      const w = text ? width : 12;
      const left = locale === "fa" ? cx > w + 20 : cx + w + 20 > innerWidth;
      tx = Math.max(4, Math.min(innerWidth - w - 4, cx + (left ? -w - 12 : 14)));
      ty = cy + 40 < innerHeight ? cy + 12 : cy - 30;
      if (!el.dataset.live) { x = tx; y = ty; el.dataset.live = "yes"; }
      if (!frame) paint();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last.current = { x: e.clientX, y: e.clientY, has: true };
      place(e.clientX, e.clientY);
    };
    // Scrolling moves content under a still pointer; re-read instead of hiding,
    // otherwise the chip stays gone until the mouse is moved again.
    const reflow = () => {
      const p = last.current;
      if (p.has) place(p.x, p.y);
    };
    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; reflow(); });
    };
    const down = () => { if (el.dataset.live) el.dataset.press = ""; };
    const up = () => { delete el.dataset.press; };
    const onBlur = () => { last.current.has = false; hide(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", onBlur);
    window.addEventListener("keydown", hide);
    document.addEventListener("pointerleave", onBlur);
    document.addEventListener("scroll", onScroll, true);
    media.addEventListener("change", hide);
    // New route, or the first mount after a click: re-show at the last pointer.
    requestAnimationFrame(reflow);
    return () => {
      hide();
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("keydown", hide);
      document.removeEventListener("pointerleave", onBlur);
      document.removeEventListener("scroll", onScroll, true);
      media.removeEventListener("change", hide);
    };
  }, [locale, pathname]);

  return <div ref={ref} aria-hidden="true" dir={locale === "fa" ? "rtl" : "ltr"} className={styles.anchor}><span className={styles.chip}><i className={styles.seed} /><span ref={label} className={styles.caption} /></span></div>;
}

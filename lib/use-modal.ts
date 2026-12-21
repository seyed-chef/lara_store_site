"use client";

import { useCallback, useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal behaviour in one place: focus moves inside the panel, Tab stays there,
 * Escape closes, the page behind becomes inert, scroll locks and focus goes
 * back to the control that opened the dialog. Attach the returned callback to
 * the panel element that holds the dialog content.
 */
export function useModal(
  open: boolean,
  onClose: () => void,
  options: { initialFocus?: { current: HTMLElement | null } } = {},
) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const initialFocus = options.initialFocus;

  const setPanel = useCallback((element: HTMLElement | null) => {
    panelRef.current = element;
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previous = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) => element.offsetParent !== null,
      );

    // Everything outside the panel stops taking focus while the dialog is open.
    const inerted: HTMLElement[] = [];
    if (panel) {
      document
        .querySelectorAll<HTMLElement>("body > header, #main, body > footer, .compare-bar, body > a")
        .forEach((element) => {
          if (element === panel || element.contains(panel) || panel.contains(element)) return;
          if (!element.hasAttribute("inert")) {
            element.setAttribute("inert", "");
            inerted.push(element);
          }
        });
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const target = initialFocus?.current ?? focusables()[0] ?? panel;
      target?.focus?.();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        panel?.focus?.();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = Boolean(panel && active && panel.contains(active));
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = originalOverflow;
      inerted.forEach((element) => element.removeAttribute("inert"));
      previous?.focus?.();
    };
  }, [open, initialFocus]);

  return setPanel;
}

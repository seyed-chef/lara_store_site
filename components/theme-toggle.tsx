"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "@/components/icons";
import { useShop } from "@/components/shop-provider";

const STORAGE_KEY = "lara-theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { chrome } = useShop();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const root = document.documentElement;
    const read = () => (root.dataset.theme === "dark" ? "dark" : "light");
    setTheme(read());

    // Follow the system appearance until the visitor picks a theme by hand.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      let stored: string | null = null;
      try {
        stored = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        // Private mode: no stored choice.
      }
      if (stored === "light" || stored === "dark") return;
      const next = event.matches ? "dark" : "light";
      root.dataset.theme = next;
      setTheme(next);
    };
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the theme still applies for this visit.
    }
  };

  const label = theme === "light" ? chrome.theme.toDark : chrome.theme.toLight;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-cursor-label={chrome.cursor.theme}
      className={`relative flex h-11 w-11 items-center justify-center rounded-[8px] text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk ${className}`}
    >
      <Sun className="theme-sun h-[18px] w-[18px]" />
      <Moon className="theme-moon h-[18px] w-[18px]" />
    </button>
  );
}

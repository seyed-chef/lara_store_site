"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const WISHLIST_KEY = "lara-wishlist-v1";
const COMPARE_KEY = "lara-compare-v1";
const RECENT_KEY = "lara-recent-v1";

export const COMPARE_LIMIT = 4;
export const RECENT_LIMIT = 6;

function readList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const value = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function writeList(key: string, value: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable in private mode; the lists still work for this visit.
  }
}

interface SavedContextValue {
  hydrated: boolean;
  wishlist: string[];
  compare: string[];
  recent: string[];
  toggleWishlist: (slug: string) => void;
  toggleCompare: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  recordView: (slug: string) => void;
}

const SavedContext = createContext<SavedContextValue | null>(null);

/** Wishlist, compare list and recently viewed products, kept in localStorage. */
export function SavedProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    // Child effects (like recording a product view) can run before this one,
    // so keep anything already set and merge the stored lists into it.
    const merge = (current: string[], stored: string[], limit?: number) => {
      if (current.length === 0) return stored;
      const merged = [...current, ...stored.filter((item) => !current.includes(item))];
      return limit ? merged.slice(0, limit) : merged;
    };
    setWishlist((current) => merge(current, readList(WISHLIST_KEY)));
    setCompare((current) => merge(current, readList(COMPARE_KEY), COMPARE_LIMIT));
    setRecent((current) => merge(current, readList(RECENT_KEY), RECENT_LIMIT));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeList(WISHLIST_KEY, wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (hydrated) writeList(COMPARE_KEY, compare);
  }, [compare, hydrated]);

  useEffect(() => {
    if (hydrated) writeList(RECENT_KEY, recent);
  }, [recent, hydrated]);

  const toggleWishlist = useCallback((slug: string) => {
    setWishlist((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  }, []);

  const toggleCompare = useCallback((slug: string) => {
    setCompare((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      return [...current, slug].slice(-COMPARE_LIMIT);
    });
  }, []);

  const removeCompare = useCallback((slug: string) => {
    setCompare((current) => current.filter((item) => item !== slug));
  }, []);

  const clearCompare = useCallback(() => setCompare([]), []);

  const recordView = useCallback((slug: string) => {
    setRecent((current) => [slug, ...current.filter((item) => item !== slug)].slice(0, RECENT_LIMIT));
  }, []);

  const value = useMemo<SavedContextValue>(
    () => ({
      hydrated,
      wishlist,
      compare,
      recent,
      toggleWishlist,
      toggleCompare,
      removeCompare,
      clearCompare,
      recordView,
    }),
    [hydrated, wishlist, compare, recent, toggleWishlist, toggleCompare, removeCompare, clearCompare, recordView],
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const context = useContext(SavedContext);
  if (!context) throw new Error("useSaved must be used inside SavedProvider");
  return context;
}

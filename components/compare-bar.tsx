"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Close, Compare } from "@/components/icons";
import { useSaved } from "@/components/saved-provider";
import { useShop } from "@/components/shop-provider";
import { toLocaleDigits } from "@/lib/catalog";

/** Floating bar that appears while products are in the compare list. */
export function CompareBar() {
  const { compare, removeCompare, clearCompare } = useSaved();
  const { products, path, chrome, locale } = useShop();
  const pathname = usePathname();

  if (compare.length === 0) return null;
  if (pathname?.endsWith("/compare")) return null;

  const items = compare
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));
  if (items.length === 0) return null;

  return (
    <div className="compare-bar fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 rounded-[12px] border border-line bg-ink-soft/95 p-2.5 shadow-[var(--c-elevate)] backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-1.5 sm:flex">
          {items.map((item) => (
            <span key={item.slug} className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[6px] border border-line bg-surface">
              <Image src={item.images[0]} alt={item.name} fill sizes="40px" className="object-cover" />
              <button
                type="button"
                onClick={() => removeCompare(item.slug)}
                aria-label={chrome.saved.compareRemove}
                className="absolute inset-0 flex items-center justify-center bg-black/55 text-white opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100"
              >
                <Close className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        <p className="min-w-0 flex-1 text-[13px] leading-snug text-mist">
          {toLocaleDigits(items.length, locale)} {chrome.saved.compare}
          <span className="hidden text-dim sm:inline"> · {chrome.saved.compareLimit}</span>
        </p>
        <button
          type="button"
          onClick={clearCompare}
          className="shrink-0 text-[13px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
        >
          {chrome.saved.compareClear}
        </button>
        <Link href={path("/compare")} className="btn btn-primary h-11 shrink-0 px-4 text-[13px] lg:h-10">
          <Compare className="h-4 w-4" />
          {chrome.saved.compareOpen}
        </Link>
      </div>
    </div>
  );
}

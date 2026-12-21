"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Close, Search } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import { normalizeSearch } from "@/lib/search";
import { useModal } from "@/lib/use-modal";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { chrome, locale, path, products } = useShop();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const needle = normalizeSearch(query);
    if (!needle) return [];
    return products
      .filter((product) =>
        normalizeSearch([product.name, product.kind, product.tagline, product.blurb, ...product.tags]
          .join(" ")).includes(needle),
      )
      .slice(0, 5);
  }, [products, query]);
  const popular = useMemo(() => {
    const featured = products.filter((product) => product.featured);
    return (featured.length > 0 ? featured : products).slice(0, 3);
  }, [products]);

  // Dialog behaviour: focus the field, trap Tab, close on Escape, return focus.
  const setPanel = useModal(open, onClose, { initialFocus: inputRef });

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  if (!open) return null;

  const shown = query.trim() ? results : popular;

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        aria-label={chrome.search.close}
        onClick={onClose}
        data-cursor-label={chrome.cursor.close}
        className="absolute inset-0 bg-black/50"
      />
      <div
        ref={setPanel}
        role="dialog"
        aria-modal="true"
        aria-label={chrome.search.label}
        className="fade-in relative border-b border-line bg-ink"
      >
        <div className="shell py-5 md:py-7">
          <div className="flex items-center gap-4 border-b border-line pb-4">
            <Search className="h-5 w-5 shrink-0 text-dim" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={chrome.search.placeholder}
              aria-label={chrome.search.label}
              aria-controls="search-results"
              aria-expanded={query.trim().length > 0}
              className="w-full bg-transparent text-[17px] text-chalk placeholder:text-dim focus:outline-none md:text-[22px]"
            />
            <button
              type="button"
              onClick={onClose}
              data-cursor-label={chrome.cursor.close}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-line text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk"
              aria-label={chrome.search.close}
            >
              <Close className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-[1fr_260px]">
            <div id="search-results">
              <p className="eyebrow">
                {query.trim() ? `${chrome.search.resultsFor} «${query.trim()}»` : chrome.search.selection}
              </p>
              <p aria-live="polite" className="sr-only">
                {query.trim()
                  ? shown.length === 0
                    ? chrome.search.empty
                    : `${toLocaleDigits(results.length, locale)} ${chrome.common.products}`
                  : ""}
              </p>
              {shown.length === 0 ? (
                <p className="mt-4 text-[13px] text-mist">{chrome.search.empty}</p>
              ) : (
                <ul className="mt-2">
                  {shown.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={path(`/product/${product.slug}`)}
                        onClick={onClose}
                        data-cursor-label={chrome.cursor.product}
                        className="group flex items-center gap-4 border-b border-line-soft py-3 transition-colors duration-150 hover:bg-surface"
                      >
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[8px] bg-surface-2">
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span dir="auto" className="block text-[14px] text-chalk">{product.name}</span>
                          <span className="block truncate text-[13px] text-dim">
                            {product.kind} · {product.tagline}
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] text-mist tabular-nums">
                          {formatPrice(product.price, locale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {query.trim() && (
                <Link
                  href={`${path("/collections/all")}?q=${encodeURIComponent(query.trim())}`}
                  onClick={onClose}
                  data-cursor-label={chrome.cursor.seeAll}
                  className="link-quiet mt-5 inline-block text-[13px]"
                >
                  {chrome.search.seeAll}
                </Link>
              )}
            </div>

            <div className="border-t border-line-soft pt-5 md:border-t-0 md:border-s md:pt-0 md:ps-8">
              <p className="eyebrow">{chrome.search.try}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {chrome.search.suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    data-cursor-label={chrome.cursor.search}
                    className="chip"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <p className="mt-6 text-[13px] leading-relaxed text-dim">{chrome.search.note}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

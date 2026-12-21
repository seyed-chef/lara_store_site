"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Compare, Heart, Star } from "@/components/icons";
import { useCart } from "@/components/cart-provider";
import { useSaved } from "@/components/saved-provider";
import { useShop } from "@/components/shop-provider";
import { formatDecimal, formatNumber, formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function Rating({
  value,
  count,
  className = "",
  tone = "default",
}: {
  value: number;
  count?: number;
  className?: string;
  /** "light" keeps the stars and number readable on dark photo overlays. */
  tone?: "default" | "light";
}) {
  const { locale } = useShop();
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        className={`flex items-center gap-0.5 ${tone === "light" ? "text-[#e3a973]" : "text-signal"}`}
        aria-hidden="true"
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} filled={star <= Math.round(value)} className="h-3 w-3" />
        ))}
      </span>
      <bdi
        dir="ltr"
        className={`whitespace-nowrap text-[13px] tabular-nums ${tone === "light" ? "text-white/90" : "text-dim"}`}
      >
        {formatDecimal(value, locale)}
        {count !== undefined ? ` (${formatNumber(count, locale)})` : ""}
      </bdi>
    </span>
  );
}

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { chrome, locale, path } = useShop();
  const { addLine } = useCart();
  const { wishlist, compare, toggleWishlist, toggleCompare } = useSaved();
  const saved = wishlist.includes(product.slug);
  const comparing = compare.includes(product.slug);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 10;

  function add() {
    if (soldOut) return;
    addLine({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      variant: product.variants?.[0],
      stock: product.stock,
    });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  }

  const discountLabel = product.discountPercent
    ? locale === "fa"
      ? `٪${toLocaleDigits(product.discountPercent, locale)} تخفیف`
      : `${product.discountPercent}% off`
    : null;

  return (
    <article
      data-cursor={soldOut ? "disabled" : "product"}
      className="spotlight lift group relative flex flex-col overflow-hidden rounded-[14px] border border-line-soft bg-surface"
    >
      <div className="zoomable shine relative aspect-square overflow-hidden bg-surface-2">
        <Link
          href={path(`/product/${product.slug}`)}
          data-cursor={soldOut ? "disabled" : "product"}
          data-cursor-label={
            soldOut ? undefined : locale === "fa" ? "مشاهده محصول" : "View product"
          }
          className="absolute inset-0 block"
          aria-label={`${product.name} — ${product.kind}`}
        >
          <Image
            src={product.images[0]}
            alt={`${product.name} — ${product.kind}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
            className="object-cover"
          />
        </Link>
        {product.badge && (
          <span className="pointer-events-none absolute top-2.5 start-2.5 rounded-[6px] bg-ink/85 px-2 py-1 text-[13px] leading-none text-chalk">
            {product.badge}
          </span>
        )}
        {(soldOut || lowStock) && (
          <span
            className={`pointer-events-none absolute top-2.5 end-2.5 rounded-[6px] px-2 py-1 text-[13px] leading-none ${
              soldOut ? "bg-ink/85 text-chalk" : "bg-signal text-[color:var(--c-accent-ink)]"
            }`}
          >
            {soldOut
              ? chrome.card.soldOut
              : `${chrome.card.lowStock} · ${toLocaleDigits(product.stock, locale)}`}
          </span>
        )}
        <div className="absolute bottom-2.5 start-2.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-pressed={saved}
            aria-label={saved ? chrome.saved.wishlistRemove : chrome.saved.wishlistAdd}
            title={saved ? chrome.saved.wishlistRemove : chrome.saved.wishlistAdd}
            data-cursor-label={saved ? chrome.saved.wishlistRemove : chrome.saved.wishlistAdd}
            className={`flex h-9 w-9 items-center justify-center rounded-[8px] border transition-colors duration-150 ${
              saved
                ? "border-signal bg-surface text-signal"
                : "border-line-soft bg-surface/95 text-mist hover:border-line hover:text-chalk"
            }`}
          >
            <Heart className="h-4 w-4" filled={saved} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.slug)}
            aria-pressed={comparing}
            aria-label={comparing ? chrome.saved.compareRemove : chrome.saved.compareAdd}
            title={comparing ? chrome.saved.compareRemove : chrome.saved.compareAdd}
            data-cursor-label={comparing ? chrome.saved.compareRemove : chrome.saved.compareAdd}
            className={`flex h-9 w-9 items-center justify-center rounded-[8px] border transition-colors duration-150 ${
              comparing
                ? "border-signal bg-surface text-signal"
                : "border-line-soft bg-surface/95 text-mist hover:border-line hover:text-chalk"
            }`}
          >
            <Compare className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[13px] text-dim">{product.kind}</span>
          <span className="hidden shrink-0 sm:inline-flex">
            <Rating value={product.rating} count={product.reviewCount} />
          </span>
        </div>

        <Link
          href={path(`/product/${product.slug}`)}
          data-cursor="link"
          data-cursor-label={soldOut ? undefined : chrome.cursor.product}
          className="mt-1.5"
        >
          <h3
            dir={locale === "fa" ? "rtl" : "auto"}
            className="line-clamp-2 font-display text-[16px] font-medium leading-[1.55] text-chalk transition-colors duration-150 group-hover:text-signal"
          >
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 hidden line-clamp-2 text-[13px] leading-[1.75] text-mist sm:block">
          {product.tagline}
        </p>

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-3">
          {discountLabel ? (
            <span
              title={product.discountTitle}
              className="rounded-[6px] bg-signal-soft px-1.5 py-0.5 text-[13px] leading-tight text-signal"
            >
              {discountLabel}
            </span>
          ) : null}
          <span className="font-display text-[17px] text-chalk tabular-nums">
            {formatPrice(product.price, locale)}
          </span>
          {product.compareAt !== undefined && product.compareAt > product.price && (
            <span className="text-[13px] text-dim line-through tabular-nums">
              {formatPrice(product.compareAt, locale)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={add}
          disabled={soldOut}
          data-cursor="cta"
          data-cursor-label={soldOut ? undefined : added ? chrome.card.added : chrome.cursor.add}
          className={`btn mt-3 h-11 w-full px-3 text-[13px] ${
            added ? "btn-ghost border-signal text-signal" : "btn-primary"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              {chrome.card.added}
            </>
          ) : soldOut ? (
            chrome.card.soldOut
          ) : (
            chrome.card.add
          )}
        </button>
      </div>
    </article>
  );
}

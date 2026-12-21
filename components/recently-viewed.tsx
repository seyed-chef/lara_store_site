"use client";

import Image from "next/image";
import Link from "next/link";
import { useSaved } from "@/components/saved-provider";
import { useShop } from "@/components/shop-provider";
import { formatPrice } from "@/lib/catalog";

/** Compact strip of products the visitor opened before this one. */
export function RecentlyViewed({ currentSlug }: { currentSlug: string }) {
  const { recent } = useSaved();
  const { products, path, chrome, locale } = useShop();

  const items = recent
    .filter((slug) => slug !== currentSlug)
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-line-soft">
      <div className="shell py-12">
        <p className="eyebrow">{chrome.saved.recentTitle}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={path(`/product/${item.slug}`)}
              className="group flex items-center gap-3 rounded-[10px] border border-line-soft bg-surface p-3 transition-colors duration-150 hover:border-line"
            >
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[6px] bg-surface-2">
                <Image src={item.images[0]} alt={item.name} fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span dir="auto" className="block truncate text-[13px] text-chalk">
                  {item.name}
                </span>
                <span className="mt-1 block text-[13px] text-mist tabular-nums">
                  {formatPrice(item.price, locale)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

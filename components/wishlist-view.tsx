"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { useSaved } from "@/components/saved-provider";
import { useShop } from "@/components/shop-provider";
import { toLocaleDigits } from "@/lib/catalog";

export function WishlistView() {
  const { wishlist } = useSaved();
  const { products, path, chrome, locale } = useShop();

  const items = wishlist
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  return (
    <div className="shell py-10 md:py-14">
      <div className="border-b border-line pb-6">
        <p className="eyebrow">{chrome.brand.name}</p>
        <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
          {chrome.saved.wishlist}
        </h1>
        {items.length > 0 && (
          <p className="mt-3 text-[13px] text-dim tabular-nums">
            {toLocaleDigits(items.length, locale)} {chrome.common.products}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 border border-line-soft bg-ink-soft p-8">
          <Heart className="h-6 w-6 text-dim" />
          <p className="mt-4 text-[14px] text-chalk">{chrome.saved.wishlistEmptyTitle}</p>
          <p className="mt-2 max-w-[420px] text-[13px] leading-[1.9] text-mist">
            {chrome.saved.wishlistEmptyBody}
          </p>
          <Link href={path("/collections/all")} className="btn btn-primary mt-5">
            {chrome.saved.wishlistBrowse}
            <ArrowRight className="h-4 w-4 rtl-flip" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index < 4} />
          ))}
        </div>
      )}
    </div>
  );
}

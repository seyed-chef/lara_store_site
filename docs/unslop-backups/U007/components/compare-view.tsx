"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Close, Compare } from "@/components/icons";
import { Rating } from "@/components/product-card";
import { useCart } from "@/components/cart-provider";
import { useSaved } from "@/components/saved-provider";
import { useShop } from "@/components/shop-provider";
import { categoryOf, formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function CompareView() {
  const { compare, removeCompare, clearCompare } = useSaved();
  const { products, path, chrome, locale } = useShop();
  const { addLine } = useCart();

  const items = compare
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  if (items.length === 0) {
    return (
      <div className="shell py-10 md:py-14">
        <div className="border-b border-line pb-6">
          <p className="eyebrow">{chrome.brand.name}</p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
            {chrome.saved.compare}
          </h1>
        </div>
        <div className="mt-8 border border-line-soft bg-ink-soft p-8">
          <Compare className="h-6 w-6 text-dim" />
          <p className="mt-4 text-[14px] text-chalk">{chrome.saved.compareEmptyTitle}</p>
          <p className="mt-2 max-w-[440px] text-[12px] leading-[1.9] text-mist">
            {chrome.saved.compareEmptyBody}
          </p>
          <Link href={path("/collections/all")} className="btn btn-primary mt-5">
            {chrome.saved.compareBack}
            <ArrowRight className="h-4 w-4 rtl-flip" />
          </Link>
        </div>
      </div>
    );
  }

  // Every spec label any compared product has, grouped in the order they appear.
  const groups = new Map<string, string[]>();
  for (const product of items) {
    for (const group of product.specs) {
      const labels = groups.get(group.group) ?? [];
      for (const [label] of group.rows) {
        if (!labels.includes(label)) labels.push(label);
      }
      groups.set(group.group, labels);
    }
  }

  const specValue = (product: Product, groupName: string, label: string) => {
    const group = product.specs.find((entry) => entry.group === groupName);
    return group?.rows.find(([rowLabel]) => rowLabel === label)?.[1] ?? "—";
  };

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    addLine({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      variant: product.variants?.[0],
      stock: product.stock,
    });
  };

  return (
    <div className="shell py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">{chrome.brand.name}</p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
            {chrome.saved.compare}
          </h1>
          <p className="mt-3 text-[12px] text-dim tabular-nums">
            {toLocaleDigits(items.length, locale)} {chrome.common.products}
          </p>
        </div>
        <button
          type="button"
          onClick={clearCompare}
          className="text-[11px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
        >
          {chrome.saved.compareClear}
        </button>
      </div>

      <div className="mt-8 overflow-x-auto border border-line-soft bg-ink-soft">
        <table className="w-full min-w-[680px] border-collapse text-start text-[12px]">
          <thead>
            <tr className="border-b border-line">
              <th className="w-[130px] p-4 text-start align-bottom text-[10px] font-normal tracking-[0.08em] text-dim uppercase">
                {chrome.saved.compareProduct}
              </th>
              {items.map((product) => (
                <th key={product.slug} className="min-w-[180px] p-4 text-start align-top font-normal">
                  <div className="relative w-[160px] max-w-full">
                    <Link href={path(`/product/${product.slug}`)} className="block">
                      <span className="relative block aspect-square w-full overflow-hidden bg-surface-2">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeCompare(product.slug)}
                      aria-label={chrome.saved.compareRemoveCol}
                      title={chrome.saved.compareRemoveCol}
                      className="absolute top-1.5 end-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-ink/90 text-mist backdrop-blur transition-colors hover:text-chalk"
                    >
                      <Close className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Link
                    href={path(`/product/${product.slug}`)}
                    dir="auto"
                    className="mt-3 block font-display text-[14px] leading-snug text-chalk"
                  >
                    {product.name}
                  </Link>
                  <span className="mt-1 block text-[10.5px] text-dim">{product.kind}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line-soft">
              <th scope="row" className="p-4 text-start align-top text-[11px] font-normal text-dim">
                {chrome.saved.comparePrice}
              </th>
              {items.map((product) => (
                <td key={product.slug} className="p-4 align-top">
                  <span className="font-display text-[15px] text-chalk tabular-nums">
                    {formatPrice(product.price, locale)}
                  </span>
                  {product.compareAt !== undefined && product.compareAt > product.price && (
                    <span className="mt-1 block text-[10.5px] text-dim line-through tabular-nums">
                      {formatPrice(product.compareAt, locale)}
                    </span>
                  )}
                </td>
              ))}
            </tr>

            <tr className="border-b border-line-soft">
              <th scope="row" className="p-4 text-start align-top text-[11px] font-normal text-dim">
                {chrome.saved.compareRating}
              </th>
              {items.map((product) => (
                <td key={product.slug} className="p-4 align-top">
                  <Rating value={product.rating} count={product.reviewCount} />
                </td>
              ))}
            </tr>

            <tr className="border-b border-line-soft">
              <th scope="row" className="p-4 text-start align-top text-[11px] font-normal text-dim">
                {chrome.saved.compareStock}
              </th>
              {items.map((product) => (
                <td key={product.slug} className="p-4 align-top">
                  {product.stock > 0 ? (
                    <span className="text-signal">{chrome.saved.compareInStock}</span>
                  ) : (
                    <span className="text-dim">{chrome.saved.compareOutStock}</span>
                  )}
                </td>
              ))}
            </tr>

            <tr className="border-b border-line-soft">
              <th scope="row" className="p-4 text-start align-top text-[11px] font-normal text-dim">
                {chrome.saved.compareCategory}
              </th>
              {items.map((product) => (
                <td key={product.slug} className="p-4 align-top text-mist">
                  {categoryOf(locale, product.category)?.name ?? product.category}
                </td>
              ))}
            </tr>

            <tr className="border-b border-line-soft">
              <th scope="row" className="p-4 text-start align-top text-[11px] font-normal text-dim">
                {chrome.saved.compareHighlights}
              </th>
              {items.map((product) => (
                <td key={product.slug} className="p-4 align-top">
                  <ul className="space-y-1.5">
                    {product.highlights.slice(0, 4).map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist">
                        <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-signal" />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>

            {[...groups.entries()].map(([groupName, labels]) => (
              <FragmentGroup
                key={groupName}
                groupName={groupName}
                labels={labels}
                items={items}
                specValue={specValue}
              />
            ))}

            <tr>
              <th scope="row" className="p-4 align-top text-[11px] font-normal text-dim">
                {chrome.saved.compareAddBag}
              </th>
              {items.map((product) => (
                <td key={product.slug} className="p-4 align-top">
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    disabled={product.stock <= 0}
                    className="btn btn-primary h-9 px-4 text-[11.5px] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {product.stock > 0 ? chrome.saved.compareAddBag : chrome.card.soldOut}
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FragmentGroup({
  groupName,
  labels,
  items,
  specValue,
}: {
  groupName: string;
  labels: string[];
  items: Product[];
  specValue: (product: Product, groupName: string, label: string) => string;
}) {
  return (
    <>
      <tr className="border-y border-line bg-surface/50">
        <th
          colSpan={items.length + 1}
          scope="colgroup"
          className="px-4 py-2.5 text-start text-[10.5px] font-normal tracking-[0.08em] text-mist uppercase"
        >
          {groupName}
        </th>
      </tr>
      {labels.map((label) => (
        <tr key={`${groupName}-${label}`} className="border-b border-line-soft last:border-0">
          <th scope="row" className="p-4 text-start align-top text-[11px] font-normal text-dim">
            {label}
          </th>
          {items.map((product) => (
            <td key={product.slug} className="p-4 align-top text-[11.5px] text-mist">
              {specValue(product, groupName, label)}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

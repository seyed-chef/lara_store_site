"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Locale, ProductCopy } from "@/lib/types";

interface AdminProduct {
  slug: string;
  price: number;
  discountPercent: number;
  discountTitle: string | null;
  discountEndsAt: string | null;
  fa: ProductCopy;
  en: ProductCopy;
}

const copy = {
  fa: {
    title: "تخفیف عمومی محصولات",
    lead: "برای مناسبت‌ها به یک یا چند محصول درصد تخفیف بدهید. قیمت فروشگاه خودکار کم می‌شود و قیمت قبلی خط‌خورده نشان داده می‌شود. اگر تاریخ پایان بگذارید، تخفیف خودکار برداشته می‌شود.",
    percent: "درصد تخفیف (۱ تا ۹۰)",
    occasion: "عنوان مناسبت (اختیاری)",
    occasionPlaceholder: "مثلاً جشن یلدا",
    ends: "پایان تخفیف (اختیاری)",
    products: "محصولات",
    selected: "انتخاب‌شده",
    selectAll: "انتخاب همه",
    clearSelection: "پاک کردن انتخاب",
    apply: "اعمال تخفیف",
    remove: "برداشتن تخفیف",
    working: "در حال ذخیره…",
    applied: "تخفیف اعمال شد.",
    removed: "تخفیف برداشته شد.",
    failed: "ذخیره نشد.",
    loading: "در حال خواندن محصولات…",
    empty: "هنوز محصولی نیست.",
    invalid: "حداقل یک محصول انتخاب کنید و درصد را بین ۱ تا ۹۰ بگذارید.",
    current: "تخفیف فعلی",
    none: "—",
    until: "تا",
    off: "٪ تخفیف",
    serverErrors: {
      date_invalid: "تاریخ پایان درست نیست.",
      invalid_input: "ورودی‌ها را بررسی کنید.",
      not_found: "محصول انتخاب‌شده پیدا نشد.",
      discount_failed: "ذخیرهٔ تخفیف ممکن نشد. دوباره تلاش کنید.",
      forbidden_origin: "درخواست از این صفحه پذیرفته نشد. صفحه را دوباره باز کنید.",
      server: "خطای سرور: ",
    },
  },
  en: {
    title: "Store-wide product discounts",
    lead: "Give one or several products a percent discount for an occasion. The storefront price drops and the old price is shown crossed out. Set an end date and the discount is removed automatically.",
    percent: "Discount percent (1–90)",
    occasion: "Occasion title (optional)",
    occasionPlaceholder: "e.g. Yalda sale",
    ends: "Discount ends (optional)",
    products: "Products",
    selected: "selected",
    selectAll: "Select all",
    clearSelection: "Clear selection",
    apply: "Apply discount",
    remove: "Remove discount",
    working: "Saving…",
    applied: "Discount applied.",
    removed: "Discount removed.",
    failed: "Could not save.",
    loading: "Loading products…",
    empty: "No products yet.",
    invalid: "Select at least one product and use a percent from 1 to 90.",
    current: "Current discount",
    none: "—",
    until: "until",
    off: "% off",
    serverErrors: {
      date_invalid: "The end date is not valid.",
      invalid_input: "Please check the fields.",
      not_found: "The selected product was not found.",
      discount_failed: "The discount could not be saved. Please try again.",
      forbidden_origin: "The request was rejected. Reload the page and try again.",
      server: "Server error: ",
    },
  },
};

function formatDate(value: string, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", { dateStyle: "medium" }).format(
      new Date(value),
    );
  } catch {
    return value.slice(0, 10);
  }
}

export function AdminProductDiscounts({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [percent, setPercent] = useState("10");
  const [title, setTitle] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/products", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { products: AdminProduct[] };
      setProducts(data.products);
    } catch {
      setError(t.failed);
    }
  }, [t.failed]);

  useEffect(() => {
    void load();
  }, [load]);

  function serverError(data: { error?: string; message?: string } | null, fallback: string) {
    if (data?.error && data.error in t.serverErrors) {
      const key = data.error as keyof typeof t.serverErrors;
      if (key !== "server") return t.serverErrors[key];
    }
    if (data?.message) return `${t.serverErrors.server}${data.message}`;
    return fallback;
  }

  function toggleProduct(slug: string) {
    setSelected((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  }

  async function submit(mode: "apply" | "clear") {
    setError(null);
    setMessage(null);
    if (selected.length === 0) {
      setError(t.invalid);
      return;
    }
    const value = Number(percent);
    if (mode === "apply" && (!Number.isFinite(value) || value < 1 || value > 90)) {
      setError(t.invalid);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/product-discounts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slugs: selected,
          percent: mode === "clear" ? 0 : Math.round(value),
          title: mode === "apply" ? title.trim() : "",
          endsAt:
            mode === "apply" && endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : null,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; message?: string }
        | null;
      if (!response.ok) {
        setError(serverError(data, t.failed));
        return;
      }
      setMessage(mode === "clear" ? t.removed : t.applied);
      if (mode === "apply") {
        setTitle("");
        setEndsAt("");
      }
      setSelected([]);
      await load();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  const inputClass = "field mt-1.5 w-full text-[12px]";

  return (
    <div className="mt-10 border-t border-line pt-8">
      <h2 className="font-display text-[17px]">{t.title}</h2>
      <p className="mt-2 max-w-[640px] text-[11.5px] leading-relaxed text-dim">{t.lead}</p>

      <div className="mt-5 border border-line-soft bg-ink-soft p-4 md:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="eyebrow">{t.percent}</span>
            <input
              value={percent}
              onChange={(event) => setPercent(event.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              dir="ltr"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">{t.occasion}</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t.occasionPlaceholder}
              maxLength={80}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">{t.ends}</span>
            <input
              type="date"
              value={endsAt}
              onChange={(event) => setEndsAt(event.target.value)}
              dir="ltr"
              className={inputClass}
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => void submit("apply")}
              disabled={busy}
              className="btn btn-primary flex-1 disabled:opacity-60"
            >
              {busy ? t.working : t.apply}
            </button>
            <button
              type="button"
              onClick={() => void submit("clear")}
              disabled={busy}
              className="btn btn-ghost shrink-0 text-[11px] disabled:opacity-60"
            >
              {t.remove}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
          <span className="text-[11px] text-dim">
            {t.products} · {toLocaleDigits(selected.length, locale)} {t.selected}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSelected((products ?? []).map((product) => product.slug))}
              className="border border-line px-2 py-1 text-[10.5px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
            >
              {t.selectAll}
            </button>
            <button
              type="button"
              onClick={() => setSelected([])}
              className="border border-line px-2 py-1 text-[10.5px] text-dim transition-colors hover:border-signal/50 hover:text-signal"
            >
              {t.clearSelection}
            </button>
          </div>
        </div>

        {!products ? (
          <p className="mt-4 text-[11.5px] text-dim">{t.loading}</p>
        ) : products.length === 0 ? (
          <p className="mt-4 text-[11.5px] text-dim">{t.empty}</p>
        ) : (
          <div className="mt-4 max-h-[320px] overflow-y-auto border border-line-soft">
            <ul className="divide-y divide-line-soft">
              {products.map((product) => {
                const checked = selected.includes(product.slug);
                const active =
                  product.discountPercent > 0 &&
                  (!product.discountEndsAt || new Date(product.discountEndsAt).getTime() > Date.now());
                return (
                  <li key={product.slug} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-[12px]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProduct(product.slug)}
                        className="h-4 w-4 shrink-0 accent-[var(--c-signal)]"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-chalk">{product.fa.name || product.en.name}</span>
                        <span className="block text-[10px] text-dim tabular-nums">
                          {formatPrice(product.price, locale)}
                        </span>
                      </span>
                    </label>
                    <div className="text-end text-[10.5px]">
                      <span className="text-dim">{t.current}: </span>
                      {active ? (
                        <span className="text-signal">
                          {toLocaleDigits(product.discountPercent, locale)}
                          {t.off}
                          {product.discountTitle ? ` · ${product.discountTitle}` : ""}
                          {product.discountEndsAt ? ` · ${t.until} ${formatDate(product.discountEndsAt, locale)}` : ""}
                        </span>
                      ) : (
                        <span className="text-dim">{t.none}</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal">
            {error}
          </p>
        )}
        {message && <p role="status" className="mt-3 text-[11.5px] text-mist">{message}</p>}
      </div>
    </div>
  );
}

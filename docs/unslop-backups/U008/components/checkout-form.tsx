"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lineId, useCart } from "@/components/cart-provider";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Check, Shield, Truck } from "@/components/icons";
import type { AccountCopy } from "@/lib/account-copy";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

type Payment = "gateway" | "snappay" | "cod";
type Shipping = "pishtaz" | "tipax" | "courier";

/** One key per checkout attempt, so a retried submit resolves to the first order. */
function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

interface PlacedOrder {
  number: string;
  status: string;
  discount?: number;
  couponCode?: string | null;
  total: number;
  items: { name: string; qty: number; unitPrice: number; variant: string | null }[];
  paymentUrl?: string;
}

export function CheckoutForm({
  locale,
  copy,
  statuses,
  prefill,
}: {
  locale: Locale;
  copy: AccountCopy["checkout"];
  statuses: AccountCopy["account"]["statuses"];
  prefill: {
    name: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    postalCode: string;
  } | null;
}) {
  const { path, chrome, settings } = useShop();
  const { lines, subtotal, shipping, total, hydrated, clear } = useCart();

  const [form, setForm] = useState({
    name: prefill?.name ?? "",
    phone: prefill?.phone ?? "",
    email: prefill?.email ?? "",
    city: prefill?.city ?? "",
    address: prefill?.address ?? "",
    postalCode: prefill?.postalCode ?? "",
    note: "",
  });
  const [payment, setPayment] = useState<Payment>("gateway");
  const [shippingMethod, setShippingMethod] = useState<Shipping>("pishtaz");
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const pendingRef = useRef(false);
  const idempotencyKey = useRef(newIdempotencyKey());
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // A code is tied to the bag total, so any change to the bag clears it.
  useEffect(() => {
    setCoupon(null);
    setCouponError(null);
  }, [subtotal]);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const FIELD_ORDER = ["name", "phone", "city", "address", "postal"] as const;

  function asciiDigits(value: string) {
    return value.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (digit) => {
      const code = digit.charCodeAt(0);
      return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
    });
  }

  /** Fields are checked here so each message can sit under its own input. */
  function validate(values: typeof form) {
    const found: Record<string, string> = {};
    if (values.name.trim().length < 2) found.name = copy.fields.name;

    const phone = asciiDigits(values.phone)
      .replace(/[^\d]/g, "")
      .replace(/^0098/, "0")
      .replace(/^98(?=9\d{9}$)/, "0");
    if (!/^09\d{9}$/.test(phone)) found.phone = copy.fields.phone;

    if (values.city.trim().length < 2) found.city = copy.fields.city;
    if (values.address.trim().length < 10) found.address = copy.fields.address;

    const postal = asciiDigits(values.postalCode).replace(/\D/g, "");
    if (postal !== "" && !/^\d{10}$/.test(postal)) found.postal = copy.fields.postal;

    return found;
  }

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code || couponBusy) return;
    setCouponBusy(true);
    setCouponError(null);
    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code,
          items: lines.map((line) => ({ slug: line.slug, variant: line.variant, qty: line.qty })),
          locale,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        coupon?: { code: string; discount: number };
        error?: string;
        message?: string;
      };
      if (!response.ok || !data.coupon) {
        const key =
          data.error && data.error in copy.couponErrors
            ? (data.error as keyof typeof copy.couponErrors)
            : "generic";
        setCoupon(null);
        // Known codes get a localized message; unknown ones show the server text.
        setCouponError(
          key === "generic" && data.message ? data.message : copy.couponErrors[key],
        );
        return;
      }
      setCoupon({ code: data.coupon.code, discount: data.coupon.discount });
      setCouponInput(data.coupon.code);
    } catch {
      setCouponError(copy.errors.network);
    } finally {
      setCouponBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // State updates are async, so a fast double submit is blocked by the ref.
    if (pendingRef.current) return;

    const found = validate(form);
    if (Object.keys(found).length > 0) {
      setFieldErrors(found);
      setError(null);
      const first = FIELD_ORDER.find((key) => found[key]);
      if (first) document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    pendingRef.current = true;
    setFieldErrors({});
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idempotencyKey.current,
          items: lines.map((line) => ({
            slug: line.slug,
            variant: line.variant,
            qty: line.qty,
          })),
          customer: {
            name: form.name,
            phone: form.phone,
            email: form.email,
            city: form.city,
            address: form.address,
            postalCode: form.postalCode,
            note: form.note,
          },
          paymentMethod: payment,
          shippingMethod,
          couponCode: coupon?.code,
          locale,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        order?: PlacedOrder & { paymentUrl?: string };
        error?: string;
        field?: string;
      };

      if (!response.ok || !data.order) {
        const code = data.error ?? "generic";
        const message = copy.errors[code as keyof typeof copy.errors] ?? copy.errors.generic;
        if (code.startsWith("coupon_")) setCoupon(null);
        setError(message);
        if (data.field && FIELD_ORDER.includes(data.field as (typeof FIELD_ORDER)[number])) {
          setFieldErrors({ [data.field]: message });
          document.getElementById(`checkout-${data.field}`)?.focus();
        }
        return;
      }

      clear();
      // The cart is gone, so the next checkout starts with a fresh key.
      idempotencyKey.current = newIdempotencyKey();

      // A configured gateway hands the buyer straight to the bank page.
      if (data.order.paymentUrl) {
        window.location.assign(data.order.paymentUrl);
        return;
      }

      setPlaced(data.order);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(copy.errors.network);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  if (placed) {
    return (
      <div className="shell py-12 md:py-20">
        <div className="mx-auto max-w-[620px] border border-line bg-ink-soft p-8 md:p-12">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-signal/40 text-signal">
            <Check className="h-5 w-5" />
          </span>
          <p className="eyebrow mt-6">{copy.successEyebrow}</p>
          <h1 className="mt-3 font-display text-[26px] leading-tight">{copy.successTitle}</h1>
          <p className="mt-3 text-[13px] leading-[1.95] text-mist">{copy.successBody}</p>

          <dl className="mt-8 space-y-2 border-t border-line-soft pt-5 text-[12.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderNumber}</dt>
              <dd dir="ltr" className="text-chalk tabular-nums">
                {placed.number}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderStatus}</dt>
              <dd className="text-mist">{statuses[placed.status as keyof typeof statuses] ?? placed.status}</dd>
            </div>
            {Boolean(placed.discount) && (
              <div className="flex justify-between gap-4">
                <dt className="text-dim">
                  {copy.couponDiscount}
                  {placed.couponCode ? (
                    <span dir="ltr" className="ms-1.5 text-[10.5px]">
                      ({placed.couponCode})
                    </span>
                  ) : null}
                </dt>
                <dd className="text-signal tabular-nums">− {formatPrice(placed.discount ?? 0, locale)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderTotal}</dt>
              <dd className="text-chalk tabular-nums">{formatPrice(placed.total, locale)}</dd>
            </div>
          </dl>

          <ul className="mt-4 space-y-1.5 border-t border-line-soft pt-4">
            {placed.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex justify-between gap-4 text-[11.5px] text-dim">
                <span>
                  {toLocaleDigits(item.qty, locale)} × {item.name}
                  {item.variant ? ` · ${item.variant}` : ""}
                </span>
                <span className="shrink-0 tabular-nums">{formatPrice(item.unitPrice * item.qty, locale)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2 border-t border-line-soft pt-4 text-[11px] leading-relaxed text-mist">
            <p className="flex items-center gap-2">
              <Truck className="h-3.5 w-3.5 shrink-0 text-signal" />
              {chrome.pdp.shipsFrom}
            </p>
            <p className="flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 shrink-0 text-signal" />
              {chrome.trust.support}
              {settings.supportPhone ? (
                <span dir="ltr" className="tabular-nums">
                  {settings.supportPhone}
                </span>
              ) : null}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={path(prefill ? "/account" : "/collections/all")} className="btn btn-primary">
              {prefill ? copy.viewOrders : copy.continueShopping}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
            <Link href={path("/")} className="btn btn-ghost">
              {chrome.nav.shop}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="shell py-16">
        <div className="h-3 w-24 animate-pulse bg-surface-2" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.8fr]">
          <div className="h-[420px] animate-pulse border border-line-soft bg-surface/40" />
          <div className="h-[260px] animate-pulse border border-line-soft bg-surface/40" />
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="shell py-16 md:py-24">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-4 max-w-[520px] font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
          {copy.emptyTitle}
        </h1>
        <p className="mt-3 max-w-[440px] text-[13px] leading-[1.9] text-mist">{copy.emptyBody}</p>
        <Link href={path("/cart")} className="btn btn-primary mt-6">
          {copy.backToCart}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </Link>
      </div>
    );
  }

  const remaining = Math.max(settings.freeShippingThreshold - subtotal, 0);
  const payable = Math.max(total - (coupon?.discount ?? 0), 0);

  return (
    <div className="shell py-10 md:py-14">
      <div className="border-b border-line pb-6">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">{copy.title}</h1>
        <p className="mt-3 max-w-[560px] text-[13px] leading-[1.9] text-mist">{copy.lead}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:gap-12">
        <form id="checkout" onSubmit={submit} noValidate className="space-y-8">
          <fieldset>
            <legend className="font-display text-[15px]">{copy.contact}</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow">{copy.name}</span>
                <input
                  id="checkout-name"
                  required
                  value={form.name}
                  onChange={set("name")}
                  className={`field mt-2 ${fieldErrors.name ? "border-signal" : ""}`}
                  maxLength={80}
                  autoComplete="name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "checkout-name-error" : undefined}
                />
                {fieldErrors.name && (
                  <span id="checkout-name-error" role="alert" className="mt-1.5 block text-[11px] text-signal">
                    {fieldErrors.name}
                  </span>
                )}
              </label>
              <label className="block">
                <span className="eyebrow">{copy.phone}</span>
                <input
                  id="checkout-phone"
                  required
                  dir="ltr"
                  inputMode="tel"
                  value={form.phone}
                  onChange={set("phone")}
                  className={`field mt-2 tabular-nums ${fieldErrors.phone ? "border-signal" : ""}`}
                  placeholder="09121234567"
                  autoComplete="tel"
                  maxLength={15}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? "checkout-phone-error" : undefined}
                />
                {fieldErrors.phone ? (
                  <span id="checkout-phone-error" role="alert" className="mt-1.5 block text-[11px] text-signal">
                    {fieldErrors.phone}
                  </span>
                ) : (
                  <span className="mt-1.5 block text-[10px] text-dim">{copy.phoneHint}</span>
                )}
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow">{copy.email}</span>
                <input
                  type="email"
                  dir="ltr"
                  value={form.email}
                  onChange={set("email")}
                  className="field mt-2"
                  autoComplete="email"
                  maxLength={160}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="border-t border-line-soft pt-7">
            <legend className="font-display text-[15px]">{copy.delivery}</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow">{copy.city}</span>
                <input
                  id="checkout-city"
                  required
                  value={form.city}
                  onChange={set("city")}
                  className={`field mt-2 ${fieldErrors.city ? "border-signal" : ""}`}
                  placeholder={copy.cityPlaceholder}
                  autoComplete="address-level2"
                  maxLength={60}
                  aria-invalid={Boolean(fieldErrors.city)}
                  aria-describedby={fieldErrors.city ? "checkout-city-error" : undefined}
                />
                {fieldErrors.city && (
                  <span id="checkout-city-error" role="alert" className="mt-1.5 block text-[11px] text-signal">
                    {fieldErrors.city}
                  </span>
                )}
              </label>
              <label className="block">
                <span className="eyebrow">{copy.postal}</span>
                <input
                  id="checkout-postal"
                  dir="ltr"
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={set("postalCode")}
                  className={`field mt-2 tabular-nums ${fieldErrors.postal ? "border-signal" : ""}`}
                  maxLength={10}
                  autoComplete="postal-code"
                  aria-invalid={Boolean(fieldErrors.postal)}
                  aria-describedby={fieldErrors.postal ? "checkout-postal-error" : undefined}
                />
                {fieldErrors.postal && (
                  <span id="checkout-postal-error" role="alert" className="mt-1.5 block text-[11px] text-signal">
                    {fieldErrors.postal}
                  </span>
                )}
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow">{copy.address}</span>
                <textarea
                  id="checkout-address"
                  required
                  rows={3}
                  value={form.address}
                  onChange={set("address")}
                  className={`field mt-2 resize-none ${fieldErrors.address ? "border-signal" : ""}`}
                  placeholder={copy.addressPlaceholder}
                  autoComplete="street-address"
                  maxLength={400}
                  aria-invalid={Boolean(fieldErrors.address)}
                  aria-describedby={fieldErrors.address ? "checkout-address-error" : undefined}
                />
                {fieldErrors.address && (
                  <span id="checkout-address-error" role="alert" className="mt-1.5 block text-[11px] text-signal">
                    {fieldErrors.address}
                  </span>
                )}
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow">{copy.note}</span>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={set("note")}
                  className="field mt-2 resize-none"
                  placeholder={copy.notePlaceholder}
                  maxLength={500}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="border-t border-line-soft pt-7">
            <legend className="font-display text-[15px]">{copy.payment}</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["gateway", copy.payGateway, copy.payGatewayNote],
                  ["snappay", copy.paySnappay, copy.paySnappayNote],
                  ["cod", copy.payCod, copy.payCodNote],
                ] as const
              ).map(([value, label, note]) => (
                <label
                  key={value}
                  className={`cursor-pointer border p-3.5 transition-colors ${
                    payment === value ? "border-chalk bg-surface" : "border-line hover:border-mist/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                    className="sr-only"
                  />
                  <span className="block text-[12.5px] text-chalk">{label}</span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-dim">{note}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="border-t border-line-soft pt-7">
            <legend className="font-display text-[15px]">{copy.shippingMethod}</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["pishtaz", copy.shipPishtaz, copy.shipPishtazNote],
                  ["tipax", copy.shipTipax, copy.shipTipaxNote],
                  ["courier", copy.shipCourier, copy.shipCourierNote],
                ] as const
              ).map(([value, label, note]) => (
                <label
                  key={value}
                  className={`cursor-pointer border p-3.5 transition-colors ${
                    shippingMethod === value ? "border-chalk bg-surface" : "border-line hover:border-mist/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={value}
                    checked={shippingMethod === value}
                    onChange={() => setShippingMethod(value)}
                    className="sr-only"
                  />
                  <span className="block text-[12.5px] text-chalk">{label}</span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-dim">{note}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p
              role="alert"
              className="border border-signal/40 bg-signal-soft px-3 py-2 text-[12px] leading-relaxed text-signal"
            >
              {error}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-dim">{copy.paymentNote}</p>

          <div className="lg:hidden">
            <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
              {pending ? copy.submitting : `${copy.submit} · ${formatPrice(payable, locale)}`}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-[112px] lg:self-start">
          <div className="border border-line bg-ink-soft p-6">
            <h2 className="font-display text-[15px]">{chrome.cartPage.summary}</h2>
            <ul className="mt-4 space-y-2 border-t border-line-soft pt-4">
              {lines.map((line) => (
                <li key={lineId(line)} className="flex justify-between gap-3 text-[12px]">
                  <span dir="auto" className="text-mist">
                    {toLocaleDigits(line.qty, locale)} × {line.name}
                    {line.variant ? ` · ${line.variant}` : ""}
                  </span>
                  <span className="shrink-0 text-dim tabular-nums">
                    {formatPrice(line.price * line.qty, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-line-soft pt-4 text-[12.5px]">
              <div className="flex justify-between text-mist">
                <span>{chrome.cart.subtotal}</span>
                <span className="tabular-nums">{formatPrice(subtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-mist">
                <span>{chrome.cart.shipping}</span>
                <span className="tabular-nums">
                  {shipping === 0 ? chrome.cart.free : formatPrice(shipping, locale)}
                </span>
              </div>
              {remaining > 0 && (
                <p className="text-[10.5px] leading-relaxed text-dim">
                  {formatPrice(remaining, locale)} {chrome.cart.freeShipLeft}
                </p>
              )}
              <div className="border-t border-line-soft pt-3">
                {coupon ? (
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-signal">
                      {copy.couponApplied} · <span dir="ltr">{coupon.code}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCoupon(null);
                        setCouponInput("");
                        setCouponError(null);
                      }}
                      className="text-[10.5px] text-dim underline decoration-line underline-offset-4 hover:text-chalk"
                    >
                      {copy.couponRemove}
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(event) => setCouponInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          void applyCoupon();
                        }
                      }}
                      placeholder={copy.couponPlaceholder}
                      aria-label={copy.couponLabel}
                      dir="ltr"
                      maxLength={24}
                      className="field min-w-0 flex-1 text-[12px] uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => void applyCoupon()}
                      disabled={couponBusy || !couponInput.trim()}
                      className="btn btn-ghost shrink-0 px-3 py-2 text-[11px] disabled:opacity-50"
                    >
                      {couponBusy ? copy.couponApplying : copy.couponApply}
                    </button>
                  </div>
                )}
                {couponError && (
                  <p role="alert" className="mt-2 text-[10.5px] leading-relaxed text-signal">
                    {couponError}
                  </p>
                )}
              </div>
              {coupon && (
                <div className="flex justify-between text-signal">
                  <span>{copy.couponDiscount}</span>
                  <span className="tabular-nums">− {formatPrice(coupon.discount, locale)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-line-soft pt-3 text-[14px] text-chalk">
                <span>{chrome.cart.total}</span>
                <span className="tabular-nums">{formatPrice(payable, locale)}</span>
              </div>
            </div>

            <button type="submit" form="checkout" disabled={pending} className="btn btn-primary mt-5 hidden w-full lg:flex disabled:opacity-60">
              {pending ? copy.submitting : copy.submit}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </button>

            <p className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-dim">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
              {copy.secureNote}
            </p>

            {!prefill && (
              <p className="mt-4 border-t border-line-soft pt-4 text-[11px] leading-relaxed text-dim">
                {copy.guestNote}{" "}
                <Link href={path("/login")} className="text-mist underline decoration-line underline-offset-4 hover:text-chalk">
                  {copy.guestLink}
                </Link>{" "}
                {copy.guestTail}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

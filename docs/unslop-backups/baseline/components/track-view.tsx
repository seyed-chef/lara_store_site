"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Truck } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import type { AccountCopy } from "@/lib/account-copy";
import type { Chrome } from "@/lib/chrome";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";

interface TrackedOrder {
  number: string;
  status: keyof AccountCopy["account"]["statuses"];
  createdAt: string;
  total: number;
  paymentMethod: keyof AccountCopy["account"]["payments"];
  shippingMethod: keyof AccountCopy["account"]["shippings"];
  city: string;
  items: { name: string; variant: string | null; qty: number; unitPrice: number }[];
}

const STEPS = ["placed", "paid", "packing", "shipped", "delivered"] as const;
const statusStep: Record<string, number> = {
  PENDING: 1,
  PAID: 2,
  PACKING: 3,
  SHIPPED: 4,
  DELIVERED: 5,
};

const statusStyles: Record<string, string> = {
  PENDING: "border-amber-500/40 text-amber-400",
  PAID: "border-signal/40 text-signal",
  PACKING: "border-line text-mist",
  SHIPPED: "border-line text-chalk",
  DELIVERED: "border-line-soft text-dim",
  CANCELLED: "border-line-soft text-dim line-through",
};

function formatDate(value: string, locale: "fa" | "en") {
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
      dateStyle: "medium",
    }).format(new Date(value));
  } catch {
    return value.slice(0, 10);
  }
}

export function TrackView({
  copy,
  account,
}: {
  copy: Chrome["track"];
  account: AccountCopy["account"];
}) {
  const { path, locale } = useShop();
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ number, phone }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        order?: TrackedOrder;
        error?: string;
      };
      if (!response.ok || !data.order) {
        const code = data.error ?? "generic";
        if (code === "not_found") setError(copy.notFound);
        else if (code === "invalid_input") setError(copy.invalid);
        else if (code === "rate_limited") setError(copy.rateLimited);
        else setError(copy.network);
        return;
      }
      setOrder(data.order);
    } catch {
      setError(copy.network);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="shell py-10 md:py-14">
      <div className="border-b border-line pb-6">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-3 max-w-[720px] font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-[560px] text-[13px] leading-[1.9] text-mist">{copy.lead}</p>
      </div>

      {!order && (
        <form onSubmit={submit} noValidate className="mt-8 max-w-[560px] space-y-4">
          <label className="block">
            <span className="eyebrow">{copy.number}</span>
            <input
              dir="ltr"
              value={number}
              onChange={(event) => setNumber(event.target.value)}
              className="field mt-2 tabular-nums"
              placeholder={copy.numberPlaceholder}
              autoComplete="off"
              maxLength={40}
              required
            />
          </label>
          <label className="block">
            <span className="eyebrow">{copy.phone}</span>
            <input
              dir="ltr"
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="field mt-2 tabular-nums"
              placeholder={copy.phonePlaceholder}
              autoComplete="tel"
              maxLength={15}
              required
            />
          </label>

          {error && (
            <p
              role="alert"
              className="border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || !number.trim() || !phone.trim()}
            className="btn btn-primary h-11 px-5 text-[12.5px] disabled:opacity-60"
          >
            {pending ? copy.submitting : copy.submit}
            <ArrowRight className="h-4 w-4 rtl-flip" />
          </button>
        </form>
      )}

      {order && (
        <div className="mt-8 max-w-[720px] border border-line bg-ink-soft p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">{copy.order}</p>
              <p dir="ltr" className="mt-2 font-display text-[20px] text-chalk tabular-nums">
                {order.number}
              </p>
              <p className="mt-1 text-[11px] text-dim">
                {copy.placed} {formatDate(order.createdAt, locale)}
              </p>
            </div>
            <span
              className={`inline-flex border px-2 py-0.5 text-[10px] ${
                statusStyles[order.status] ?? "border-line text-mist"
              }`}
            >
              {account.statuses[order.status] ?? order.status}
            </span>
          </div>

          {order.status === "CANCELLED" ? (
            <p className="mt-5 border-t border-line-soft pt-4 text-[12px] text-dim">{copy.cancelled}</p>
          ) : (
            <ol className="mt-6 flex gap-1 border-t border-line-soft pt-5">
              {STEPS.map((stepName, index) => {
                const done = (statusStep[order.status] ?? 1) > index;
                return (
                  <li key={stepName} className="flex flex-1 flex-col items-center gap-1.5 text-center">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${
                        done ? "border-signal bg-signal-soft text-signal" : "border-line text-dim"
                      }`}
                    >
                      {done ? <Check className="h-3 w-3" /> : toLocaleDigits(index + 1, locale)}
                    </span>
                    <span className={`text-[10px] ${done ? "text-mist" : "text-dim"}`}>
                      {copy.timeline[stepName]}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {order.status === "PENDING" && (
            <p className="mt-4 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal">
              {copy.pendingNote}{" "}
              <Link href={path("/account")} className="underline underline-offset-4">
                {copy.accountLink}
              </Link>
            </p>
          )}

          <div className="mt-5 grid gap-4 border-t border-line-soft pt-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-dim">{copy.items}</p>
              <ul className="mt-2 space-y-1.5">
                {order.items.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex justify-between gap-3 text-[11.5px]">
                    <span className="text-mist">
                      {toLocaleDigits(item.qty, locale)} × {item.name}
                      {item.variant ? ` · ${item.variant}` : ""}
                    </span>
                    <span className="shrink-0 text-dim tabular-nums">
                      {formatPrice(item.unitPrice * item.qty, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <dl className="space-y-2 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{copy.shipping}</dt>
                <dd className="text-mist">{account.shippings[order.shippingMethod]}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{account.payment}</dt>
                <dd className="text-mist">{account.payments[order.paymentMethod]}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{copy.city}</dt>
                <dd className="text-mist">{order.city}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-line-soft pt-2">
                <dt className="text-dim">{copy.total}</dt>
                <dd className="text-chalk tabular-nums">{formatPrice(order.total, locale)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line-soft pt-4">
            <button
              type="button"
              onClick={() => {
                setOrder(null);
                setNumber("");
                setPhone("");
                setError(null);
              }}
              className="btn btn-ghost h-9 px-4 text-[11.5px]"
            >
              <Truck className="h-4 w-4" />
              {copy.another}
            </button>
            <Link
              href={path("/account")}
              className="text-[11.5px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
            >
              {copy.accountLink}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

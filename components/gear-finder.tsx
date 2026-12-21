"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Compass } from "@/components/icons";
import { Rating } from "@/components/product-card";
import { useCart } from "@/components/cart-provider";
import { useShop } from "@/components/shop-provider";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Need = "mouse" | "keyboard" | "headset" | "desk";
type Budget = "low" | "mid" | "high" | "any";
type Priority = "speed" | "comfort" | "quiet" | "look";

const PRIORITY_WORDS: Record<Priority, string[]> = {
  speed: ["سبک", "سریع", "تأخیر", "تاخیر", "دقت", "fps", "rapid", "light", "speed", "wireless", "بی سیم", "بی‌سیم", "آنالوگ", "analog", "esports"],
  comfort: ["ارگونومی", "راحتی", "راحت", "مچ", "صندلی", "ergonom", "comfort", "wrist", "chair"],
  quiet: ["سکوت", "بی صدا", "بی‌صدا", "حذف نویز", "quiet", "silent", "anc", "noise"],
  look: ["نور", "rgb", "ظاهر", "light", "backlight", "glow", "نمایش", "پد", "ست"],
};

function matchesNeed(product: Product, need: Need) {
  const kind = `${product.kind} ${product.name}`.toLowerCase();
  if (need === "mouse") {
    return (kind.includes("ماوس") || kind.includes("mouse")) && !kind.includes("پد") && !kind.includes("pad");
  }
  if (need === "keyboard") return kind.includes("کیبورد") || kind.includes("keyboard");
  if (need === "headset") return kind.includes("هدست") || kind.includes("هدفون") || kind.includes("headset");
  return (
    product.category === "desk-setup" ||
    product.category === "comfort-ergonomics" ||
    product.category === "bundles"
  );
}

function inBudget(price: number, budget: Budget) {
  if (budget === "low") return price < 5_000_000;
  if (budget === "mid") return price >= 5_000_000 && price <= 12_000_000;
  if (budget === "high") return price > 12_000_000;
  return true;
}

export function GearFinder() {
  const { products, path, chrome, locale } = useShop();
  const { addLine } = useCart();
  const copy = chrome.finder;

  const [step, setStep] = useState(0);
  const [need, setNeed] = useState<Need | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [priority, setPriority] = useState<Priority | null>(null);
  const [done, setDone] = useState(false);

  const questions = [
    {
      title: copy.q1,
      options: (["mouse", "keyboard", "headset", "desk"] as Need[]).map((value) => ({
        value,
        label: copy.a1[value],
      })),
    },
    {
      title: copy.q2,
      options: (["low", "mid", "high", "any"] as Budget[]).map((value) => ({
        value,
        label: copy.a2[value],
      })),
    },
    {
      title: copy.q3,
      options: (["speed", "comfort", "quiet", "look"] as Priority[]).map((value) => ({
        value,
        label: copy.a3[value],
      })),
    },
  ];

  function choose(value: string) {
    if (step === 0) setNeed(value as Need);
    if (step === 1) setBudget(value as Budget);
    if (step === 2) setPriority(value as Priority);
    if (step < 2) {
      setStep(step + 1);
    } else {
      setDone(true);
    }
  }

  function restart() {
    setStep(0);
    setNeed(null);
    setBudget(null);
    setPriority(null);
    setDone(false);
  }

  const results =
    done && need && budget && priority
      ? products
          .filter((product) => matchesNeed(product, need))
          .map((product) => {
            const text = `${product.kind} ${product.name} ${product.tags.join(" ")} ${product.blurb}`.toLowerCase();
            const priorityHits = PRIORITY_WORDS[priority].filter((word) => text.includes(word)).length;
            const budgetOk = inBudget(product.price, budget);
            const score = (budgetOk ? 50 : 0) + priorityHits * 8 + product.rating * 2 + (product.featured ? 3 : 0);
            return { product, score, budgetOk, priorityHits };
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
      : [];

  const current = questions[step];
  const currentValue = step === 0 ? need : step === 1 ? budget : priority;

  return (
    <div className="shell py-10 md:py-14">
      <div className="border-b border-line pb-6">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-3 max-w-[720px] font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-[560px] text-[13px] leading-[1.9] text-mist">{copy.lead}</p>
      </div>

      {!done && (
        <div className="mt-8 max-w-[720px]">
          <div className="flex items-center gap-3">
            <span className="text-[13px] text-dim tabular-nums">
              {copy.step} {toLocaleDigits(step + 1, locale)} {copy.of} {toLocaleDigits(3, locale)}
            </span>
            <span className="flex flex-1 gap-1.5">
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  className={`h-[3px] flex-1 rounded-full ${index <= step ? "bg-signal" : "bg-line"}`}
                />
              ))}
            </span>
          </div>

          <h2 className="mt-6 font-display text-[clamp(1.3rem,2.6vw,1.7rem)] leading-snug">
            {current.title}
          </h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {current.options.map((option) => {
              const active = currentValue === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => choose(option.value)}
                  aria-pressed={active}
                  className={`flex min-h-12 items-center justify-between gap-3 rounded-[10px] border px-4 py-3.5 text-start text-[14px] transition-colors duration-150 ${
                    active
                      ? "border-chalk bg-surface text-chalk"
                      : "border-line text-mist hover:border-dim hover:text-chalk"
                  }`}
                >
                  {option.label}
                  <ArrowRight className="h-4 w-4 shrink-0 text-dim rtl-flip" />
                </button>
              );
            })}
          </div>

          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="mt-6 text-[13px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
            >
              {copy.back}
            </button>
          )}
        </div>
      )}

      {done && (
        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[clamp(1.4rem,2.8vw,1.9rem)]">{copy.resultTitle}</h2>
              <p className="mt-2 text-[13px] text-mist">{copy.resultLead}</p>
            </div>
            <button
              type="button"
              onClick={restart}
              className="text-[13px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
            >
              {copy.tryAgain}
            </button>
          </div>

          {results.length === 0 ? (
            <div className="panel mt-6 bg-ink-soft p-8">
              <Compass className="h-6 w-6 text-dim" />
              <p className="mt-4 text-[13px] text-mist">{copy.none}</p>
              <button type="button" onClick={restart} className="btn btn-ghost mt-5">
                {copy.restart}
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {results.map(({ product, budgetOk, priorityHits }, index) => (
                <article
                  key={product.slug}
                  className={`flex flex-col rounded-[14px] border bg-surface p-4 ${
                    index === 0 ? "border-signal" : "border-line-soft"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    {index === 0 ? (
                      <span className="border border-signal/40 bg-signal-soft px-2 py-0.5 text-[13px] text-signal">
                        {copy.best}
                      </span>
                    ) : (
                      <span className="text-[13px] text-dim tabular-nums">
                        {toLocaleDigits(index + 1, locale)}
                      </span>
                    )}
                    <Rating value={product.rating} count={product.reviewCount} />
                  </div>

                  <Link href={path(`/product/${product.slug}`)} className="mt-3 block">
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-[10px] bg-surface-2">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="object-cover"
                      />
                    </span>
                    <span dir="auto" className="mt-3 block font-display text-[15px] leading-snug text-chalk">
                      {product.name}
                    </span>
                  </Link>
                  <p className="mt-1 text-[13px] text-dim">{product.kind}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-[6px] border border-line px-2 py-0.5 text-[13px] text-mist">
                      <Check className="h-3 w-3 text-signal" />
                      {copy.reasonCategory}
                    </span>
                    {budgetOk && (
                      <span className="inline-flex items-center gap-1 rounded-[6px] border border-line px-2 py-0.5 text-[13px] text-mist">
                        <Check className="h-3 w-3 text-signal" />
                        {copy.reasonBudget}
                      </span>
                    )}
                    {priorityHits > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-[6px] border border-line px-2 py-0.5 text-[13px] text-mist">
                        <Check className="h-3 w-3 text-signal" />
                        {copy.reasonPriority}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 font-display text-[17px] text-chalk tabular-nums">
                    {formatPrice(product.price, locale)}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() =>
                        addLine({
                          slug: product.slug,
                          name: product.name,
                          price: product.price,
                          image: product.images[0],
                          variant: product.variants?.[0],
                          stock: product.stock,
                        })
                      }
                      className="btn btn-primary h-10 flex-1 px-3 text-[13px]"
                    >
                      {product.stock > 0 ? copy.add : chrome.card.soldOut}
                    </button>
                    <Link href={path(`/product/${product.slug}`)} className="btn btn-ghost h-10 px-3 text-[13px]">
                      {copy.view}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

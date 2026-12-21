import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { SensorSweep } from "@/components/motion";
import { getChrome } from "@/lib/chrome";
import { href, isLocale } from "@/lib/i18n";
import { getSite } from "@/lib/site";

export const dynamic = "force-static";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "دربارهٔ لارا" : "About Lara",
    description: fa
      ? "لارا یک فروشگاه کوچک و گزیده در تهران است. هر محصول پیش از ورود به قفسه، دست‌کم دویست ساعت استفاده می‌شود."
      : "Lara is a small, selective gaming store in Tehran. Every product is used for at least 200 hours before it earns a place on the shelf.",
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const site = await getSite();
  const t = site.pages[locale].about;

  return (
    <div>
      <section className="shell grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.25]">
            {t.title}
          </h1>
          {t.body.map((paragraph) => (
            <p key={paragraph.slice(0, 20)} className="mt-5 max-w-[520px] text-[15px] leading-[1.95] text-mist">
              {paragraph}
            </p>
          ))}
          <SensorSweep className="mt-8 hidden h-20 w-20 text-dim lg:block" />
        </div>
        <div className="zoomable relative aspect-[4/3] overflow-hidden rounded-[14px] border border-line-soft bg-surface-2 lg:aspect-[5/4]">
          <Image
            src="/images/about.jpg"
            alt={t.photoAlt}
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover"
          />
          <p className="absolute bottom-3 start-3 rounded-[8px] border border-white/15 bg-black/65 px-3 py-1.5 text-[13px] text-white/90 backdrop-blur-sm">
            {t.bench}
          </p>
        </div>
      </section>

      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {t.numbers.map((item) => (
            <div key={item.label}>
              <p className="font-display text-[28px] leading-none tabular-nums">{item.value}</p>
              <p className="mt-2 text-[13px] text-dim">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell grid gap-8 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="eyebrow">{t.shortEyebrow}</p>
          <h2 className="mt-3 font-display text-[clamp(1.7rem,3.2vw,2.3rem)]">
            {t.shortTitle}
          </h2>
        </div>
        <div className="space-y-4">
          {t.shortBody.map((paragraph) => (
            <p key={paragraph.slice(0, 20)} className="text-[15px] leading-[1.95] text-mist">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="border-t border-line-soft" id="principles">
        <div className="shell py-14 md:py-16">
          <p className="eyebrow">{t.principlesEyebrow}</p>
          <h2 className="mt-3 max-w-[600px] font-display text-[clamp(1.7rem,3.2vw,2.3rem)]">
            {t.principlesTitle}
          </h2>
          <div className="mt-8 grid gap-px overflow-hidden rounded-[14px] border border-line-soft bg-line-soft md:grid-cols-2">
            {t.principles.map((principle) => (
              <div key={principle.number} className="bg-surface p-6">
                <span className="text-[13px] text-dim tabular-nums">{principle.number}</span>
                <h3 className="mt-3 font-display text-[17px] text-chalk">{principle.title}</h3>
                <p className="mt-2 max-w-[430px] text-[14px] leading-[1.95] text-mist">
                  {principle.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line-soft">
        <div className="shell py-14 md:py-16">
          <blockquote className="mx-auto max-w-[760px] text-center">
            <p className="font-display text-[clamp(1.4rem,3vw,2rem)] leading-[1.7] text-chalk">
              {t.quoteTitle}
            </p>
            <footer className="mt-5 text-[13px] text-dim">{t.quoteBy}</footer>
          </blockquote>
        </div>
      </section>

      <section className="border-t border-line-soft">
        <div className="shell flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <p className="max-w-[500px] text-[13px] leading-[1.95] text-mist">{t.closing}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={href(locale, "/collections/all")} className="btn btn-primary">
              {t.shop}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
            <Link href={href(locale, "/guide")} className="btn btn-ghost">
              {t.guide}
            </Link>
          </div>
        </div>
      </section>

      <p className="shell pb-10 text-[13px] text-dim">{chrome.filtersNote}</p>
    </div>
  );
}

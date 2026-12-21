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
      <section className="shell grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 font-display text-[clamp(2.1rem,5vw,3.7rem)] leading-[1.12]">
            {t.title}
          </h1>
          {t.body.map((paragraph) => (
            <p key={paragraph.slice(0, 20)} className="mt-5 max-w-[500px] text-[14.5px] leading-[2] text-mist">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="zoomable relative aspect-[4/3] overflow-hidden bg-surface lg:aspect-[5/4]">
          <Image
            src="/images/about.jpg"
            alt={t.photoAlt}
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <p className="absolute bottom-4 start-4 border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] text-white/75 backdrop-blur">
            {t.bench}
          </p>
        </div>
      </section>

      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.numbers.map((item) => (
            <div key={item.label}>
              <p className="font-display text-[26px] leading-none">{item.value}</p>
              <p className="mt-2 text-[11px] text-dim">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell grid gap-10 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow">{t.shortEyebrow}</p>
          <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.2]">
            {t.shortTitle}
          </h2>
          <SensorSweep className="mt-8 hidden h-24 w-24 text-mist/60 lg:block" />
        </div>
        <div className="space-y-5">
          {t.shortBody.map((paragraph) => (
            <p key={paragraph.slice(0, 20)} className="text-[14px] leading-[2] text-mist">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="border-t border-line-soft" id="principles">
        <div className="shell py-16 md:py-20">
          <p className="eyebrow">{t.principlesEyebrow}</p>
          <h2 className="mt-4 max-w-[600px] font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.2]">
            {t.principlesTitle}
          </h2>
          <div className="mt-10 grid gap-px border border-line-soft bg-line-soft md:grid-cols-2">
            {t.principles.map((principle) => (
              <div key={principle.number} className="bg-ink p-7">
                <span className="font-display text-[11px] text-dim">{principle.number}</span>
                <h3 className="mt-4 font-display text-[17px] text-chalk">{principle.title}</h3>
                <p className="mt-2 max-w-[430px] text-[12.5px] leading-[2] text-mist">
                  {principle.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line-soft">
        <div className="shell py-16 md:py-20">
          <blockquote className="mx-auto max-w-[760px] text-center">
            <p className="font-display text-[clamp(1.4rem,3.2vw,2.2rem)] leading-[1.6] text-chalk">
              {t.quoteTitle}
            </p>
            <footer className="mt-6 text-[11px] text-dim">{t.quoteBy}</footer>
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

      <p className="shell pb-10 text-[11px] text-dim">{chrome.filtersNote}</p>
    </div>
  );
}

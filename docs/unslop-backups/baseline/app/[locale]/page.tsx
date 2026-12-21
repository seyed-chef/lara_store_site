import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Card, Check, ReturnArrow, Shield, Sparkle, Truck } from "@/components/icons";
import { AimTrack, KeycapWave, LatencyRing, PostureDiagram, ScrollCue, SensorSweep, Waveform } from "@/components/motion";
import { ProductCard, Rating } from "@/components/product-card";
import { ShowcaseRotator } from "@/components/showcase-rotator";
import { categoriesOf, formatPrice } from "@/lib/catalog";
import { listProducts } from "@/lib/products";
import { getChrome } from "@/lib/chrome";
import { href, isLocale } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import type { SectionId } from "@/lib/site-content";

export const dynamic = "force-static";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const site = await getSite();
  const seo = site.seo[locale === "en" ? "en" : "fa"];
  return { title: seo.title, description: seo.description };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const [site, products] = await Promise.all([getSite(), listProducts(locale)]);
  const t = site.copy[locale];
  const categories = categoriesOf(locale);
  const featured = products.filter((product) => product.featured);
  const selection = (featured.length > 0 ? featured : products).slice(0, 3);
  const bundle =
    products.find((product) => product.slug === "quiet-setup") ??
    products.find((product) => product.category === "bundles") ??
    products[0];

  // The showcase walks through the ready-made sets first, then the editorial
  // selection, without repeating a product.
  const showcasePool = [bundle, ...products.filter((product) => product.category === "bundles"), ...selection]
    .flatMap((product) => (product ? [product] : []))
    .filter((product, index, all) => all.findIndex((item) => item.slug === product.slug) === index);
  const showcase = showcasePool.slice(0, 5).map((product) => ({
    slug: product.slug,
    name: product.name,
    blurb: product.blurb,
    image: product.images[0],
    tag: categories.find((category) => category.slug === product.category)?.name ?? t.bundleEyebrow,
    price: formatPrice(product.price, locale),
    compareAt: product.compareAt ? formatPrice(product.compareAt, locale) : undefined,
    save: product.compareAt ? formatPrice(product.compareAt - product.price, locale) : undefined,
    href: href(locale, `/product/${product.slug}`),
  }));

  // The promise strip repeats its lines so the loop never shows a gap.
  const promiseItems = t.promiseLines
    .map((label, index) => ({ label, Icon: [Truck, ReturnArrow, Shield, Card][index] ?? Check }))
    .filter(({ label }) => label && label.trim());

  // Each section is a block, so the dashboard can reorder or hide it without
  // touching the markup. The manager writes the order to the database.
  const blocks: Record<SectionId, ReactNode> = {
    hero: (
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="aurora">
          <span className="start-[-6%] top-[-12%] h-[52vw] w-[52vw] bg-rgb-2" />
          <span className="end-[-10%] top-[18%] h-[40vw] w-[40vw] bg-rgb-1" />
          <span className="start-[26%] bottom-[-22%] h-[36vw] w-[36vw] bg-rgb-3" />
        </div>

        <div className="shell relative grid items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-20">
          <div className="fade-up">
            <p className="eyebrow inline-flex items-center gap-2">
              <Sparkle className="h-3.5 w-3.5 text-signal" />
              {t.eyebrow}
            </p>
            <h1 className="display-tight mt-6 font-display text-[clamp(2.8rem,7.2vw,5.2rem)] leading-[1.02] font-medium">
              {t.titleA}
              <br />
              <span className="rgb-text">{t.titleB}</span>
            </h1>
            <p className="mt-7 max-w-[440px] text-[15px] leading-[1.85] text-mist">{t.lead}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href={href(locale, "/collections/all")} className="btn btn-primary group">
                {t.shop}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link
                href={href(locale, "/guide")}
                className="group inline-flex items-center gap-2 text-[13px] text-mist transition-colors hover:text-chalk"
              >
                {t.guide}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 rtl-flip" />
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] text-mist">
              {[t.promiseLines[0], t.promiseLines[3], t.promiseLines[1]]
                .filter((line) => line && line.trim())
                .map((line) => (
                  <li key={line} className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 shrink-0 text-signal" />
                    {line}
                  </li>
                ))}
            </ul>

            <dl className="mt-14 grid max-w-[440px] grid-cols-3 gap-6 border-t border-line-soft pt-7">
              {t.stats.map((stat, index) => (
                <div key={index}>
                  <dd className="font-display text-[20px] text-chalk">{stat.value}</dd>
                  <dt className="mt-1 text-[10px] text-dim">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="fade-in relative">
            <div
              data-tilt
              className="rgb-frame glow-ring hero-media relative aspect-[4/4.6] w-full overflow-hidden bg-surface scan"
            >
              <Image
                src="/images/hero-desk.jpg"
                alt={
                  locale === "fa"
                    ? "میز کار گرم در شب: چراغ برنجی، کیبورد مکانیکی با نور کهربایی و ماوس روی پد نمدی"
                    : "A warm desk at night: a brass lamp, a mechanical keyboard with amber backlight and a mouse on a felt mat"
                }
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <span className="absolute top-4 start-4 border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] tracking-[0.1em] text-white/90 backdrop-blur">
                {t.heroTag}
              </span>
              <div className="absolute end-4 bottom-4 start-4 flex items-end justify-between gap-4 border border-white/15 bg-black/55 p-4 backdrop-blur-md">
                <div>
                  <p className="text-[10px] text-white/75">{t.inFrame}</p>
                  <p className="mt-1 text-[12px] text-white/90">{t.inFrameValue}</p>
                </div>
                <Rating value={4.9} count={51} tone="light" className="hidden sm:inline-flex" />
              </div>
            </div>

            <div className="pointer-events-none absolute -top-8 -end-6 h-24 w-24 text-mist/70 sm:h-28 sm:w-28">
              <SensorSweep className="h-full w-full" />
            </div>
            <div className="pointer-events-none absolute -bottom-6 -start-4 hidden w-[120px] text-mist/60 sm:block">
              <KeycapWave className="w-full" />
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-4 hidden justify-center md:flex">
          <ScrollCue className="h-8 w-5 text-dim" />
        </div>
      </section>
    ),

    promises: (
      <section aria-label={t.promiseHeading} className="overflow-hidden border-b border-line-soft bg-ink-soft py-3">
        <ul className="sr-only">
          {promiseItems.map(({ label }) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <div aria-hidden="true" className="marquee marquee-slow">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center gap-10 pe-10">
              {[...promiseItems, ...promiseItems, ...promiseItems].map(({ label, Icon }, index) => (
                <span key={`${label}-${index}`} className="flex shrink-0 items-center gap-2.5 text-[11px] text-mist">
                  <Icon className="h-4 w-4 shrink-0 text-signal" />
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>
    ),

    marquee: (
      <div aria-hidden="true" className="overflow-hidden border-b border-line-soft bg-ink-soft py-3">
        <div className="marquee gap-8">
          {[...t.marquee.filter((item) => item && item.trim()), ...t.marquee.filter((item) => item && item.trim())].map(
            (item, index) => (
              <span
                key={`${item}-${index}`}
                className="flex shrink-0 items-center gap-8 text-[10px] tracking-[0.16em] text-dim uppercase"
              >
                <span className="h-1 w-1 rounded-full bg-rgb-2" />
                {item}
              </span>
            ),
          )}
        </div>
      </div>
    ),

    categories: (
      <section className="shell py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.categoriesEyebrow}</p>
            <h2 className="mt-4 max-w-[560px] font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
              {t.categoriesTitle}
            </h2>
          </div>
          <Link href={href(locale, "/collections/all")} className="link-quiet text-[12px]">
            {t.categoriesLink}
          </Link>
        </div>

        <div className="reveal mt-10 grid gap-px border border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={href(locale, `/collections/${category.slug}`)}
              className="spotlight group relative flex flex-col bg-ink p-5 transition-colors duration-300 hover:bg-surface/60"
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px scale-x-0 bg-gradient-to-r from-rgb-2 via-rgb-3 to-rgb-1 transition-transform duration-500 group-hover:scale-x-100" />
              <div className="shine relative aspect-[16/11] overflow-hidden bg-surface">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover opacity-90 transition-all duration-[900ms] group-hover:scale-[1.08] group-hover:opacity-100 group-active:scale-[1.08]"
                />
              </div>
              <div className="mt-5 flex items-baseline justify-between">
                <h3 className="font-display text-[15px] text-chalk">{category.name}</h3>
                <span className="font-display text-[10px] text-dim">{category.number}</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-mist">{category.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-[11px] text-dim transition-colors group-hover:text-chalk">
                {t.explore}
                <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    ),

    vibe: (
      <section className="relative overflow-hidden border-y border-line-soft bg-ink-soft">
        <div className="aurora">
          <span className="end-[-8%] top-[-10%] h-[34vw] w-[34vw] bg-rgb-4" />
          <span className="start-[-10%] bottom-[-16%] h-[30vw] w-[30vw] bg-rgb-2" />
        </div>
        <div className="shell relative grid items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-24">
          <div className="relative">
            <div data-tilt className="zoomable shine relative aspect-[16/10] overflow-hidden border border-line">
              <Image
                src="/images/rgb-setup.jpg"
                alt={
                  locale === "fa"
                    ? "میز بازی در شب با نور غیرمستقیم و کیبورد نورانی"
                    : "A gaming desk at night with indirect RGB light and a backlit keyboard"
                }
                fill
                sizes="(min-width: 1024px) 56vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-6 end-4 w-[168px] border border-line bg-ink p-3">
              <KeycapWave className="w-full" />
              <p className="mt-2 text-center text-[9px] text-dim">{t.keycapNote}</p>
            </div>
          </div>

          <div>
            <p className="eyebrow">{t.vibeEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.15]">{t.vibeTitle}</h2>
            <p className="mt-5 max-w-[460px] text-[13.5px] leading-[1.95] text-mist">{t.vibeLead}</p>
            <ul className="mt-6 space-y-3">
              {t.vibePoints
                .filter((point) => point && point.trim())
                .map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[12.5px] text-mist">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rgb-3" />
                    {point}
                  </li>
                ))}
            </ul>
            <Link href={href(locale, "/collections/bundles")} className="btn btn-ghost mt-8">
              {t.vibeCta}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </section>
    ),

    selection: (
      <section className="shell py-20 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.selectionEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
              {t.selectionTitle}
            </h2>
          </div>
          <p className="max-w-[300px] text-[13px] leading-relaxed text-mist">{t.selectionLead}</p>
        </div>

        <div className="reveal mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {selection.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index === 0} />
          ))}
          <div className="spotlight relative flex flex-col justify-between overflow-hidden border border-line-soft bg-surface p-6">
            <div className="pointer-events-none absolute -end-8 -top-8 h-32 w-32 text-mist/40">
              <AimTrack className="h-full w-full" />
            </div>
            <div className="relative">
              <p className="eyebrow">{t.unsure}</p>
              <p className="mt-4 font-display text-[21px] leading-[1.3] text-chalk">{t.unsureTitle}</p>
              <p className="mt-3 text-[12px] leading-relaxed text-mist">{t.unsureBody}</p>
            </div>
            <Link href={href(locale, "/guide")} className="btn btn-ghost relative mt-8 w-full justify-between">
              {t.guideCta}
              <ArrowUpRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </section>
    ),

    philosophy: (
      <section className="shell grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="zoomable shine relative aspect-[4/3] overflow-hidden bg-surface">
          <Image
            src="/images/about.jpg"
            alt={
              locale === "fa"
                ? "کارگاه لارا در تهران، در حال مونتاژ یک کیبورد"
                : "A Wooting 60HE+ being assembled on a workbench in Tehran"
            }
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/55 via-transparent to-transparent" />
          <p className="absolute bottom-4 start-4 border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] text-white/85 backdrop-blur">
            {t.bench}
          </p>
        </div>
        <div>
          <p className="eyebrow">{t.philosophyEyebrow}</p>
          <h2 className="mt-4 max-w-[500px] font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
            {t.philosophyTitle}
          </h2>
          <p className="mt-6 max-w-[470px] text-[14px] leading-[2] text-mist">{t.philosophyBody}</p>
          <div className="mt-8 flex items-center gap-4">
            <LatencyRing className="h-14 w-14 shrink-0 text-mist" />
            <p className="max-w-[280px] text-[11.5px] leading-relaxed text-dim">{t.measureNote}</p>
          </div>
        </div>
      </section>
    ),

    trust: (
      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell py-16 md:py-20">
          <p className="eyebrow">{t.trustEyebrow}</p>
          <h2 className="mt-4 max-w-[560px] font-display text-[clamp(1.7rem,3.4vw,2.4rem)] leading-[1.15]">
            {t.trustTitle}
          </h2>
          <div className="reveal mt-10 grid gap-px border border-line-soft bg-line-soft md:grid-cols-3">
            {t.trust
              .map((item, index) => ({ ...item, index }))
              .filter((item) => item.title.trim() || item.body.trim())
              .map((item) => {
                const Glyph = [SensorSweep, Waveform, PostureDiagram][item.index] ?? SensorSweep;
                return (
                  <div key={item.index} className="spotlight group bg-ink p-6">
                    <div className="h-20 w-full text-mist/70 transition-colors duration-500 group-hover:text-mist">
                      <Glyph className="h-full w-full" />
                    </div>
                    <h3 className="mt-4 font-display text-[16px] text-chalk">{item.title}</h3>
                    <p className="mt-2 text-[12.5px] leading-[1.9] text-mist">{item.body}</p>
                  </div>
                );
              })}
          </div>
        </div>
      </section>
    ),

    reviews: (
      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.reviewsEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,3.4vw,2.4rem)] leading-[1.15]">{t.reviewsTitle}</h2>
          </div>
          <Rating value={4.8} count={1140} />
        </div>
        <div className="reveal mt-10 grid gap-px border border-line-soft bg-line-soft md:grid-cols-3">
          {t.testimonials
            .filter((item) => item.quote.trim() || item.name.trim())
            .map((item, index) => (
              <figure key={index} className="spotlight flex flex-col justify-between bg-ink p-6">
                <blockquote className="text-[13.5px] leading-[2] text-mist">«{item.quote}»</blockquote>
                <figcaption className="mt-6 border-t border-line-soft pt-4">
                  <p className="text-[12px] text-chalk">{item.name}</p>
                  <p className="mt-1 text-[10px] text-dim">{item.detail}</p>
                </figcaption>
              </figure>
            ))}
        </div>
      </section>
    ),

    showcase:
      showcase.length > 0 ? (
        <ShowcaseRotator
          items={showcase}
          labels={{
            cta: t.viewProduct,
            all: chrome.common.viewAll,
            allHref: href(locale, "/collections/all"),
            save: t.bundleSave,
          }}
        />
      ) : null,

    closing: (
      <section className="shell py-20">
        <div className="flex flex-col items-start justify-between gap-8 border-t border-line-soft pt-12 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[480px] font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
              {t.closingTitle}
            </h2>
            <p className="mt-4 max-w-[440px] text-[13.5px] leading-[1.95] text-mist">{t.closingBody}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={href(locale, "/contact")} className="btn btn-primary">
              {t.closingCta}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
            <Link href={href(locale, "/guide")} className="btn btn-ghost">
              {t.closingSecondary}
            </Link>
          </div>
        </div>
      </section>
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Store",
            name: locale === "fa" ? "لارا" : "Lara",
            slogan: chrome.brand.slogan,
            address: {
              "@type": "PostalAddress",
              addressLocality: "Tehran",
              addressCountry: "IR",
            },
            currenciesAccepted: "IRR",
            paymentAccepted: "Bank gateway, Snapp Pay, cash on delivery in Tehran",
          }),
        }}
      />

      {site.sections
        .filter((section) => section.visible)
        .map((section) => (
          <div key={section.id} id={`section-${section.id}`} className="scroll-mt-24">
            {blocks[section.id]}
          </div>
        ))}
    </>
  );
}

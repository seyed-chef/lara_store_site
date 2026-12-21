import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Card, Check, ReturnArrow, Shield, Truck } from "@/components/icons";
import { PostureDiagram, SensorSweep, Waveform } from "@/components/motion";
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

  const promiseItems = t.promiseLines
    .map((label, index) => ({ label, Icon: [Truck, ReturnArrow, Shield, Card][index] ?? Check }))
    .filter(({ label }) => label && label.trim());

  const marqueeItems = t.marquee.filter((item) => item && item.trim());

  const blocks: Record<SectionId, ReactNode> = {
    hero: (
      <section className="border-b border-line-soft">
        <div className="shell grid items-center gap-10 py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-16">
          <div className="fade-up">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1 className="display-tight mt-5 font-display text-[clamp(2.4rem,5.2vw,4.2rem)] leading-[1.05] font-medium">
              {t.titleA}
              <br />
              <span className="text-signal">{t.titleB}</span>
            </h1>
            <p className="mt-6 max-w-[460px] text-[16px] leading-[1.9] text-mist">{t.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={href(locale, "/collections/all")} className="btn btn-primary group">
                {t.shop}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link
                href={href(locale, "/guide")}
                className="group inline-flex min-h-11 items-center gap-2 px-2 text-[14px] text-mist transition-colors duration-150 hover:text-chalk"
              >
                {t.guide}
                <ArrowUpRight className="h-4 w-4 rtl-flip" />
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-mist">
              {[t.promiseLines[0], t.promiseLines[3], t.promiseLines[1]]
                .filter((line) => line && line.trim())
                .map((line) => (
                  <li key={line} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 shrink-0 text-dim" />
                    {line}
                  </li>
                ))}
            </ul>

            <dl className="mt-10 grid max-w-[460px] grid-cols-3 gap-6 border-t border-line-soft pt-6">
              {t.stats.map((stat, index) => (
                <div key={index}>
                  <dd className="font-display text-[22px] text-chalk tabular-nums">
                    <bdi dir="ltr">{stat.value}</bdi>
                  </dd>
                  <dt className="mt-1 text-[13px] text-dim">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="fade-in relative">
            <div
              data-tilt
              className="spotlight hero-media relative aspect-[4/4.3] w-full overflow-hidden rounded-[14px] border border-line-soft bg-surface-2"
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
              <span className="absolute top-3 start-3 rounded-[6px] bg-black/65 px-2.5 py-1 text-[13px] leading-none text-white/90">
                {t.heroTag}
              </span>
              <div className="absolute end-3 bottom-3 start-3 flex items-center justify-between gap-4 rounded-[10px] border border-white/15 bg-black/60 px-3 py-2.5 text-white backdrop-blur-sm">
                <div>
                  <p className="text-[13px] text-white/75">{t.inFrame}</p>
                  <p className="mt-0.5 text-[13px] text-white/95">{t.inFrameValue}</p>
                </div>
                <Rating value={4.9} count={51} tone="light" className="hidden sm:inline-flex" />
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    promises: (
      <section aria-label={t.promiseHeading} className="border-b border-line-soft bg-ink-soft">
        <ul className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3">
          {promiseItems.map(({ label, Icon }) => (
            <li key={label} className="flex items-center gap-2 text-[13px] text-mist">
              <Icon className="h-4 w-4 shrink-0 text-dim" />
              {label}
            </li>
          ))}
        </ul>
      </section>
    ),

    marquee: marqueeItems.length > 0 ? (
      <div className="overflow-hidden border-b border-line-soft bg-ink-soft py-3">
        <div className="marquee gap-8">
          {[0, 1].map((copyIndex) => (
            <div
              key={copyIndex}
              aria-hidden={copyIndex === 1 ? "true" : undefined}
              className="flex shrink-0 items-center gap-8 pe-8 text-[13px] text-dim"
            >
              {marqueeItems.map((item, index) => (
                <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-8">
                  <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-signal" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    ) : null,

    categories: (
      <section className="shell py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.categoriesEyebrow}</p>
            <h2 className="mt-3 max-w-[560px] font-display text-[clamp(1.7rem,3.2vw,2.4rem)]">
              {t.categoriesTitle}
            </h2>
          </div>
          <Link href={href(locale, "/collections/all")} className="link-quiet text-[14px]">
            {t.categoriesLink}
          </Link>
        </div>

        <div className="reveal mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={href(locale, `/collections/${category.slug}`)}
              className="group spotlight lift flex flex-col rounded-[14px] border border-line-soft bg-surface p-3"
            >
              <div className="zoomable relative aspect-[16/11] overflow-hidden rounded-[10px] bg-surface-2">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3 className="font-display text-[16px] text-chalk">{category.name}</h3>
                <span className="text-[13px] text-dim tabular-nums">{category.number}</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.8] text-mist">{category.description}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-dim transition-colors duration-150 group-hover:text-chalk">
                {t.explore}
                <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    ),

    vibe: (
      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell grid items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:py-20">
          <div className="relative">
            <div
              data-tilt
              className="spotlight shine zoomable relative aspect-[16/10] overflow-hidden rounded-[14px] border border-line-soft bg-surface-2"
            >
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
            </div>
            <p className="absolute end-3 bottom-3 max-w-[240px] rounded-[8px] border border-white/15 bg-black/65 px-3 py-1.5 text-[13px] leading-[1.6] text-white/90 backdrop-blur-sm">
              {t.keycapNote}
            </p>
          </div>

          <div>
            <p className="eyebrow">{t.vibeEyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(1.7rem,3.2vw,2.3rem)]">{t.vibeTitle}</h2>
            <p className="mt-5 max-w-[460px] text-[15px] leading-[1.95] text-mist">{t.vibeLead}</p>
            <ul className="mt-5 space-y-2">
              {t.vibePoints
                .filter((point) => point && point.trim())
                .map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px] leading-[1.8] text-mist">
                    <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-dim" />
                    {point}
                  </li>
                ))}
            </ul>
            <Link href={href(locale, "/collections/bundles")} className="btn btn-ghost mt-7">
              {t.vibeCta}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </section>
    ),

    selection: (
      <section className="shell py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.selectionEyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(1.7rem,3.2vw,2.4rem)]">
              {t.selectionTitle}
            </h2>
          </div>
          <p className="max-w-[320px] text-[14px] leading-[1.8] text-mist">{t.selectionLead}</p>
        </div>

        <div className="reveal mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {selection.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index === 0} />
          ))}
          <div className="spotlight panel flex flex-col justify-between p-6">
            <div>
              <p className="eyebrow">{t.unsure}</p>
              <p className="mt-3 font-display text-[20px] leading-[1.5] text-chalk">{t.unsureTitle}</p>
              <p className="mt-2.5 text-[14px] leading-[1.85] text-mist">{t.unsureBody}</p>
            </div>
            <Link href={href(locale, "/guide")} className="btn btn-ghost mt-6 w-full justify-between">
              {t.guideCta}
              <ArrowUpRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </section>
    ),

    philosophy: (
      <section className="shell grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="zoomable relative aspect-[4/3] overflow-hidden rounded-[14px] border border-line-soft bg-surface-2">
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
          <p className="absolute bottom-3 start-3 rounded-[8px] border border-white/15 bg-black/65 px-3 py-1.5 text-[13px] text-white/90 backdrop-blur-sm">
            {t.bench}
          </p>
        </div>
        <div>
          <p className="eyebrow">{t.philosophyEyebrow}</p>
          <h2 className="mt-3 max-w-[500px] font-display text-[clamp(1.7rem,3.2vw,2.4rem)]">
            {t.philosophyTitle}
          </h2>
          <p className="mt-5 max-w-[480px] text-[15px] leading-[1.95] text-mist">{t.philosophyBody}</p>
          <p className="mt-6 max-w-[400px] border-s-2 border-signal ps-4 text-[13px] leading-[1.85] text-dim">
            {t.measureNote}
          </p>
        </div>
      </section>
    ),

    trust: (
      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell py-16 md:py-20">
          <p className="eyebrow">{t.trustEyebrow}</p>
          <h2 className="mt-3 max-w-[560px] font-display text-[clamp(1.6rem,3vw,2.2rem)]">
            {t.trustTitle}
          </h2>
          <div className="reveal mt-8 grid gap-px overflow-hidden rounded-[14px] border border-line-soft bg-line-soft md:grid-cols-3">
            {t.trust
              .map((item, index) => ({ ...item, index }))
              .filter((item) => item.title.trim() || item.body.trim())
              .map((item) => {
                const Glyph = [SensorSweep, Waveform, PostureDiagram][item.index] ?? SensorSweep;
                return (
                <div key={item.index} className="spotlight bg-ink p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-[13px] text-dim tabular-nums">
                      {locale === "fa" ? ["۰۱", "۰۲", "۰۳"][item.index] ?? "۰۱" : ["01", "02", "03"][item.index] ?? "01"}
                    </span>
                    <Glyph className="h-11 w-11 shrink-0 text-dim" />
                  </div>
                  <h3 className="mt-3 font-display text-[17px] text-chalk">{item.title}</h3>
                  <p className="mt-2 text-[14px] leading-[1.9] text-mist">{item.body}</p>
                </div>
                );
              })}
          </div>
        </div>
      </section>
    ),

    reviews: (
      <section className="shell py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.reviewsEyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,3vw,2.2rem)]">{t.reviewsTitle}</h2>
          </div>
          <Rating value={4.8} count={1140} />
        </div>
        <div className="reveal mt-8 grid gap-px overflow-hidden rounded-[14px] border border-line-soft bg-line-soft md:grid-cols-3">
          {t.testimonials
            .filter((item) => item.quote.trim() || item.name.trim())
            .map((item, index) => (
              <figure key={index} className="spotlight flex flex-col justify-between bg-ink p-6">
                <blockquote className="text-[14px] leading-[1.95] text-mist">«{item.quote}»</blockquote>
                <figcaption className="mt-5 border-t border-line-soft pt-4">
                  <p className="text-[13px] text-chalk">{item.name}</p>
                  <p className="mt-0.5 text-[13px] text-dim">{item.detail}</p>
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
      <section className="shell py-16 md:py-20">
        <div className="flex flex-col items-start justify-between gap-8 border-t border-line-soft pt-10 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[480px] font-display text-[clamp(1.7rem,3.2vw,2.4rem)]">
              {t.closingTitle}
            </h2>
            <p className="mt-3 max-w-[460px] text-[15px] leading-[1.9] text-mist">{t.closingBody}</p>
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

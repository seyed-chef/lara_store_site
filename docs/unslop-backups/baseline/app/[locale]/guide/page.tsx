import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { AimTrack, PostureDiagram } from "@/components/motion";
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
    title: fa ? "راهنمای خرید" : "The buying guide",
    description: fa
      ? "چطور ماوس، کیبورد، هدست و میز را یک‌بار درست انتخاب کنیم. گریپ، وزن سوئیچ، تیونینگ صدا و مشخصاتی که مهم نیستند."
      : "How to choose a mouse, keyboard, headset and desk setup once. Grip, switch weight, audio tuning and the specs that do not matter.",
  };
}

export default async function GuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const site = await getSite();
  const t = site.pages[locale].guide;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="aurora">
          <span className="end-[-8%] top-[-20%] h-[32vw] w-[32vw] bg-rgb-4" />
          <span className="start-[-6%] bottom-[-24%] h-[26vw] w-[26vw] bg-rgb-2" />
        </div>
        <div className="shell relative py-14 md:py-20">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[840px] font-display text-[clamp(2.1rem,5vw,3.7rem)] leading-[1.12]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-[640px] text-[14.5px] leading-[2] text-mist">{t.lead}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {t.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="chip">
                {section.number} · {section.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="shell grid gap-12 py-14 lg:grid-cols-[1fr_280px] lg:gap-20">
        <div className="max-w-[720px]">
          {t.sections.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-b border-line-soft py-10 first:pt-0 last:border-0"
            >
              <p className="eyebrow">{section.number}</p>
              <h2 className="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)] leading-[1.3]">
                {section.title}
              </h2>
              <p className="mt-4 text-[14px] leading-[2] text-chalk">{section.intro}</p>
              <div className="mt-4 space-y-4">
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 20)} className="text-[13.5px] leading-[2.05] text-mist">
                    {paragraph}
                  </p>
                ))}
              </div>
              <p className="mt-6 border-s-2 border-signal/60 ps-4 text-[12.5px] leading-[2] text-mist">
                <span className="text-[10px] text-signal">{t.inShort}</span>
                <br />
                {section.note}
              </p>

              {section.id === "mouse" && <AimTrack className="mt-8 h-24 w-full text-mist/50" />}
              {section.id === "desk" && <PostureDiagram className="mt-8 h-32 w-full text-mist/50" />}
            </article>
          ))}

          <section className="scroll-mt-28 pt-10" id="what-we-skip">
            <p className="eyebrow">{t.skipEyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)]">{t.skipTitle}</h2>
            <div className="mt-6 divide-y divide-line-soft border-y border-line-soft">
              {t.skips.map((skip, index) => (
                <div
                  key={skip.title}
                  className="grid grid-cols-[32px_1fr] gap-4 py-5 transition-colors duration-300 hover:bg-surface/40"
                >
                  <span className="font-display text-[11px] text-dim">0{index + 1}</span>
                  <div>
                    <h3 className="text-[14px] text-chalk">{skip.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-[1.95] text-mist">{skip.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-12 border border-line bg-ink-soft p-7">
            <p className="eyebrow">{t.ctaEyebrow}</p>
            <p className="mt-3 max-w-[520px] text-[14px] leading-[2] text-mist">{t.ctaBody}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={href(locale, "/contact")} className="btn btn-primary">
                {t.ctaPrimary}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link href={href(locale, "/collections/all")} className="btn btn-ghost">
                {t.ctaSecondary}
              </Link>
              <Link href={href(locale, "/finder")} className="btn btn-ghost">
                {chrome.finder.cta}
              </Link>
            </div>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-[104px]">
            <p className="eyebrow">{t.asideTitle}</p>
            <ul className="mt-4 space-y-3 border-s border-line-soft">
              {t.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block border-s border-transparent ps-4 text-[12px] text-mist transition-colors hover:border-mist hover:text-chalk"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#what-we-skip"
                  className="block border-s border-transparent ps-4 text-[12px] text-mist transition-colors hover:border-mist hover:text-chalk"
                >
                  {t.skipLink}
                </a>
              </li>
            </ul>
            <Link
              href={href(locale, "/faq")}
              className="mt-8 inline-flex items-center gap-2 text-[11px] text-dim transition-colors hover:text-chalk"
            >
              {t.faqLink}
              <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" />
            </Link>
          </div>
        </aside>
      </section>

      <p className="shell pb-6 text-[11px] text-dim">{chrome.filtersNote}</p>
    </div>
  );
}

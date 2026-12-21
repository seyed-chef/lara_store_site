import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "@/components/icons";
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
    title: fa ? "پرسش‌های پرتکرار" : "FAQ",
    description: fa
      ? "زمان ارسال به تهران و شهرستان، روش‌های پرداخت، بازگشت کالا و گارانتی. پاسخ روشن، بدون تبصرهٔ ریز."
      : "Delivery times across Iran, payment methods, returns and warranty claims. Plain answers, no small print.",
  };
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const site = await getSite();
  const t = site.pages[locale].faq;

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: t.groups.flatMap((group) =>
              group.items.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            ),
          }),
        }}
      />

      <section className="border-b border-line-soft">
        <div className="shell py-14 md:py-20">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[720px] font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.12]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-[560px] text-[14px] leading-[2] text-mist">
            {t.lead}{" "}
            <a
              href={`mailto:${t.email}`}
              className="text-chalk underline decoration-line underline-offset-4"
            >
              {t.email}
            </a>
            {t.leadTail}
          </p>
        </div>
      </section>

      <section className="shell grid gap-12 py-14 lg:grid-cols-[1fr_300px] lg:gap-20">
        <div>
          {t.groups.map((group) => (
            <div key={group.title} className="mb-12 last:mb-0">
              <h2 className="text-[11px] tracking-[0.1em] text-dim uppercase">{group.title}</h2>
              <div className="mt-4 border-t border-line-soft">
                {group.items.map((item) => (
                  <details
                    key={item.id}
                    id={item.id}
                    className="group scroll-mt-28 border-b border-line-soft"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                      <h3 className="text-[14px] leading-relaxed text-chalk transition-colors group-hover:text-chalk/80">
                        {item.question}
                      </h3>
                      <Plus className="h-4 w-4 shrink-0 text-dim transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="max-w-[660px] pb-5 text-[13px] leading-[2.05] text-mist">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <aside>
          <div className="border border-line bg-ink-soft p-6">
            <p className="eyebrow">{t.asideEyebrow}</p>
            <p className="mt-3 text-[13px] leading-[2] text-mist">{t.asideBody}</p>
            <Link href={href(locale, "/contact")} className="btn btn-ghost mt-5 w-full">
              {t.asideCta}
            </Link>
            <div className="mt-6 space-y-2 border-t border-line-soft pt-5 text-[11px] text-dim">
              <p dir="ltr">{t.email}</p>
              <p>{t.hours}</p>
              <p>{t.city}</p>
            </div>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-dim">{chrome.filtersNote}</p>
        </aside>
      </section>
    </div>
  );
}

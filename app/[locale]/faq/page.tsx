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
        <div className="shell py-12 md:py-16">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-[720px] font-display text-[clamp(2rem,4.4vw,3.1rem)] leading-[1.25]">
            {t.title}
          </h1>
          <p className="mt-5 max-w-[560px] text-[15px] leading-[1.95] text-mist">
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

      <section className="shell grid gap-10 py-12 lg:grid-cols-[1fr_280px] lg:gap-16">
        <div>
          {t.groups.map((group) => (
            <div key={group.title} className="mb-12 last:mb-0">
              <h2 className="text-[14px] font-medium text-chalk">{group.title}</h2>
              <div className="mt-4 border-t border-line-soft">
                {group.items.map((item) => (
                  <details
                    key={item.id}
                    id={item.id}
                    className="group scroll-mt-28 border-b border-line-soft"
                  >
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-6 py-4 [&::-webkit-details-marker]:hidden">
                      <h3 className="text-[15px] font-medium leading-[1.7] text-chalk">
                        {item.question}
                      </h3>
                      <Plus className="h-4 w-4 shrink-0 text-dim transition-transform duration-200 group-open:rotate-45" />
                    </summary>
                    <p className="max-w-[660px] pb-5 text-[14px] leading-[1.95] text-mist">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <aside>
          <div className="panel bg-ink-soft p-6">
            <p className="eyebrow">{t.asideEyebrow}</p>
            <p className="mt-3 text-[14px] leading-[1.95] text-mist">{t.asideBody}</p>
            <Link href={href(locale, "/contact")} className="btn btn-ghost mt-5 w-full">
              {t.asideCta}
            </Link>
            <div className="mt-6 space-y-2 border-t border-line-soft pt-5 text-[13px] text-dim">
              <p dir="ltr">{t.email}</p>
              <p>{t.hours}</p>
              <p>{t.city}</p>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-dim">{chrome.filtersNote}</p>
        </aside>
      </section>
    </div>
  );
}

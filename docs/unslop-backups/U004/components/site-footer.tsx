import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { Instagram, Telegram, Whatsapp } from "@/components/icons";
import { categoriesOf } from "@/lib/catalog";
import type { Chrome } from "@/lib/chrome";
import type { FooterCopy } from "@/lib/page-content";
import type { Locale, StoreSettings } from "@/lib/types";
import { href } from "@/lib/i18n";

export function SiteFooter({
  locale,
  chrome,
  settings,
  copy,
}: {
  locale: Locale;
  chrome: Chrome;
  settings: StoreSettings;
  copy: FooterCopy;
}) {
  const categories = categoriesOf(locale);

  const helpLinks = [
    { href: "/guide", label: copy.guide },
    { href: "/finder", label: chrome.finder.eyebrow },
    { href: "/track", label: chrome.track.eyebrow },
    { href: "/wishlist", label: chrome.saved.wishlist },
    { href: "/faq", label: copy.faq },
    { href: "/faq#shipping", label: copy.shippingReturns },
    { href: "/contact", label: copy.contactLink },
    { href: "/account", label: copy.account },
  ];

  const companyLinks = [
    { href: "/about", label: copy.about },
    { href: "/about#principles", label: copy.howWeChoose },
    { href: "/admin", label: copy.operations },
  ];

  const notice = locale === "fa" ? settings.announcementFa : settings.announcementEn;

  return (
    <footer className="relative mt-24 bg-ink-soft">
      <hr className="divider-soft" />
      <div className="shell py-14 md:py-20">
        {notice && (
          <p className="mb-12 border-s border-signal/50 ps-4 text-[12.5px] leading-relaxed text-mist">
            {notice}
          </p>
        )}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] columns-rule">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[15px] font-semibold tracking-[0.42em]">{copy.brand}</span>
              <span className="h-[5px] w-[5px] rounded-full bg-signal" />
            </div>
            <p className="mt-4 max-w-[280px] text-[13px] leading-relaxed text-mist">
              {copy.tagline}
            </p>

            <div className="mt-6 flex gap-2">
              <a
                href="https://t.me/lara"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
                className="flex h-9 w-9 items-center justify-center border border-line text-mist transition-colors hover:border-mist/50 hover:text-chalk"
              >
                <Telegram className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com/lara"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center border border-line text-mist transition-colors hover:border-mist/50 hover:text-chalk"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/9891002233"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="flex h-9 w-9 items-center justify-center border border-line text-mist transition-colors hover:border-mist/50 hover:text-chalk"
              >
                <Whatsapp className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-8 max-w-[300px]">
              <p className="eyebrow">{copy.newsletter}</p>
              <div className="mt-3">
                <NewsletterForm />
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow">{copy.shop}</p>
            <ul className="mt-4 space-y-3">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={href(locale, `/collections/${category.slug}`)}
                    data-cursor-label={`${chrome.cursor.category} · ${category.name}`}
                    className="hover-line text-[13px] text-mist transition-colors hover:text-chalk"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={href(locale, "/collections/all")}
                  data-cursor-label={chrome.cursor.all}
                  className="text-[13px] text-mist transition-colors hover:text-chalk"
                >
                  {copy.allProducts}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow">{copy.help}</p>
            <ul className="mt-4 space-y-3">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={href(locale, link.href)}
                    data-cursor-label={link.label}
                    className="hover-line text-[13px] text-mist transition-colors hover:text-chalk"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">{copy.company}</p>
            <ul className="mt-4 space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={href(locale, link.href)}
                    data-cursor-label={link.label}
                    className="hover-line text-[13px] text-mist transition-colors hover:text-chalk"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <address className="mt-6 space-y-1.5 text-[11px] leading-relaxed text-dim not-italic">
              <p className="max-w-[210px]">{copy.contact}</p>
              <p dir="ltr" className="tabular-nums">
                {settings.supportPhone || copy.phone}
              </p>
              {settings.supportEmail && <p dir="ltr">{settings.supportEmail}</p>}
              <p>{copy.hours}</p>
            </address>
          </div>
        </div>

        <p className="mt-14 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-dim">
          <span>{copy.tickerShipping}</span>
          <span aria-hidden="true" className="h-3 w-px bg-gradient-to-b from-transparent via-line to-transparent" />
          <span>{copy.tickerReturns}</span>
          <span aria-hidden="true" className="h-3 w-px bg-gradient-to-b from-transparent via-line to-transparent" />
          <span>{copy.tickerSupport}</span>
        </p>

        <hr className="divider-soft mt-7" />

        <div className="mt-7 flex flex-col gap-3 text-[11px] text-dim sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.rights}</p>
          <p className="max-w-[440px] sm:text-end">{copy.concept}</p>
        </div>
      </div>
    </footer>
  );
}

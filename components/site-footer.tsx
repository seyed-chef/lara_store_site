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
    <footer className="mt-20 border-t border-line-soft bg-ink-soft">
      <div className="shell py-12 md:py-16">
        {notice && (
          <p className="mb-10 border-s-2 border-signal ps-4 text-[14px] leading-[1.8] text-mist">
            {notice}
          </p>
        )}
        <div className="columns-rule grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8">
          <div>
            <span className="font-display text-[18px] font-semibold text-chalk">{copy.brand}</span>
            <p className="mt-3 max-w-[300px] text-[14px] leading-[1.8] text-mist">{copy.tagline}</p>

            <div className="mt-5 flex gap-2">
              <a
                href="https://t.me/lara"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-line text-mist transition-colors duration-150 hover:border-dim hover:text-chalk lg:h-9 lg:w-9"
              >
                <Telegram className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com/lara"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-line text-mist transition-colors duration-150 hover:border-dim hover:text-chalk lg:h-9 lg:w-9"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/9891002233"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-line text-mist transition-colors duration-150 hover:border-dim hover:text-chalk lg:h-9 lg:w-9"
              >
                <Whatsapp className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-6 max-w-[300px]">
              <p className="eyebrow">{copy.newsletter}</p>
              <div className="mt-3">
                <NewsletterForm />
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow">{copy.shop}</p>
            <ul className="mt-3 space-y-1">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={href(locale, `/collections/${category.slug}`)}
                    data-cursor-label={`${chrome.cursor.category} · ${category.name}`}
                    className="hover-line inline-flex min-h-11 items-center text-[14px] text-mist lg:min-h-8"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={href(locale, "/collections/all")}
                  data-cursor-label={chrome.cursor.all}
                  className="hover-line inline-flex min-h-11 items-center text-[14px] text-mist lg:min-h-8"
                >
                  {copy.allProducts}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow">{copy.help}</p>
            <ul className="mt-3 space-y-1">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={href(locale, link.href)}
                    data-cursor-label={link.label}
                    className="hover-line inline-flex min-h-11 items-center text-[14px] text-mist lg:min-h-8"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">{copy.company}</p>
            <ul className="mt-3 space-y-1">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={href(locale, link.href)}
                    data-cursor-label={link.label}
                    className="hover-line inline-flex min-h-11 items-center text-[14px] text-mist lg:min-h-8"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <address className="mt-5 space-y-1.5 text-[13px] leading-[1.9] text-dim not-italic">
              <p className="max-w-[220px]">{copy.contact}</p>
              <p dir="ltr" className="tabular-nums">
                {settings.supportPhone || copy.phone}
              </p>
              {settings.supportEmail && <p dir="ltr">{settings.supportEmail}</p>}
              <p>{copy.hours}</p>
            </address>
          </div>
        </div>

        <p className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-dim">
          <span>{copy.tickerShipping}</span>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span>{copy.tickerReturns}</span>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span>{copy.tickerSupport}</span>
        </p>

        <hr className="mt-6 border-0 border-t border-line-soft" />

        <div className="mt-6 flex flex-col gap-2 text-[13px] text-dim sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.rights}</p>
          <p className="max-w-[440px] sm:text-end">{copy.concept}</p>
        </div>
      </div>
    </footer>
  );
}

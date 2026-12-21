import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { CompareBar } from "@/components/compare-bar";
import { CursorHalo } from "@/components/cursor-halo";
import { SavedProvider } from "@/components/saved-provider";
import { SessionProvider } from "@/components/session-provider";
import { ShopProvider } from "@/components/shop-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { accentCss } from "@/lib/accent";
import { getChrome } from "@/lib/chrome";
import { listProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { getSite } from "@/lib/site";
import { dirOf, isLocale } from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
  weight: ["400", "500", "600"],
});

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  weight: ["400", "500", "600"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale === "fa";

  return {
    metadataBase: new URL("https://lara.example.com"),
    title: {
      default: fa ? "لارا — برای مهارت، نه ظاهر" : "Lara — For skill, not skin",
      template: fa ? "%s · لارا" : "%s · Lara",
    },
    description: fa
      ? "فروشگاه گزیدهٔ تجهیزات گیمینگ برای کسانی که به عملکرد، راحتی و کیفیت ساخت اهمیت می‌دهند. نُه محصول، تست‌شده در تهران، ارسال به سراسر ایران."
      : "A selective gaming store for players who care about performance, comfort and build quality. Nine products, tested in Tehran, delivered across Iran.",
    keywords: fa
      ? ["تجهیزات گیمینگ", "ماوس گیمینگ", "کیبورد مکانیکال", "هدست گیمینگ", "میز گیمینگ", "لارا"]
      : ["premium gaming gear", "gaming mouse", "mechanical keyboard", "gaming headset", "Lara"],
    alternates: {
      canonical: `/${locale}`,
      languages: { fa: "/fa", en: "/en" },
    },
    openGraph: {
      title: fa ? "لارا — برای مهارت، نه ظاهر" : "Lara — For skill, not skin",
      description: fa
        ? "فروشگاهی کوچک و گزیده برای گیمرهایی که ترجیح می‌دهند یک‌بار درست بخرند."
        : "A small, selective gaming store for players who would rather buy once.",
      type: "website",
      siteName: fa ? "لارا" : "Lara",
      locale: fa ? "fa_IR" : "en_US",
    },
  };
}

// Use the stored choice when there is one; otherwise follow the system.
const themeScript = `(function(){var t=null;try{t=localStorage.getItem("lara-theme")}catch(e){}var d="light";if(t==="light"||t==="dark"){d=t}else{try{if(window.matchMedia("(prefers-color-scheme: dark)").matches)d="dark"}catch(e){}}document.documentElement.dataset.theme=d})();`;

export const viewport: Viewport = {
  viewportFit: "cover",
};

/** Public pages are cached and revalidated from the dashboard after a save. */
export const revalidate = 60;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const dir = dirOf(locale);
  const [products, settings, site] = await Promise.all([listProducts(locale), getSettings(), getSite()]);
  const header = site.pages[locale].header;
  const footer = site.pages[locale].footer;
  const customAccent = site.accentColor;

  return (
    <html
      lang={locale}
      dir={dir}
      data-theme="light"
      data-accent={customAccent ? "custom" : site.accent}
      suppressHydrationWarning
      className={`${inter.variable} ${interTight.variable} ${vazirmatn.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {customAccent && <style dangerouslySetInnerHTML={{ __html: accentCss(customAccent) }} />}
      </head>
      <body>
        <ShopProvider locale={locale} chrome={chrome} products={products} settings={settings}>
          <SessionProvider>
            <CartProvider>
              <SavedProvider>
                <a
                  href="#main"
                  className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:start-3 focus:z-[100] focus:bg-chalk focus:px-4 focus:py-2 focus:text-ink"
                >
                  {chrome.actions.skip}
                </a>
                <SiteHeader header={header} />
                <main id="main">{children}</main>
                <SiteFooter locale={locale} chrome={chrome} settings={settings} copy={footer} />
                <CartDrawer />
                <CompareBar />
                <CursorHalo locale={locale} />
              </SavedProvider>
            </CartProvider>
          </SessionProvider>
        </ShopProvider>
      </body>
    </html>
  );
}

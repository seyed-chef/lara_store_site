"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { SearchOverlay } from "@/components/search-overlay";
import { useSaved } from "@/components/saved-provider";
import { useSession } from "@/components/session-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { useShop } from "@/components/shop-provider";
import { Bag, ChevronDown, Close, Globe, Heart, Menu, Search, User } from "@/components/icons";
import { switchLocaleHref } from "@/lib/i18n";
import { useModal } from "@/lib/use-modal";
import { categoriesOf, toLocaleDigits } from "@/lib/catalog";
import type { HeaderCopy } from "@/lib/page-content";

export function SiteHeader({ header }: { header: HeaderCopy }) {
  const { chrome, locale, path } = useShop();
  const { count, openCart } = useCart();
  const { user } = useSession();
  const { wishlist } = useSaved();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const categories = categoriesOf(locale);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Focus trap, Escape, scroll lock and focus return for the mobile menu.
  const setMenuPanel = useModal(menuOpen, () => setMenuOpen(false));

  const navLinks = [
    { href: path("/guide"), label: header.guide, cue: chrome.cursor.guide },
    { href: path("/about"), label: header.about, cue: chrome.cursor.about },
    ...(user?.role === "ADMIN"
      ? [{ href: path("/admin"), label: header.admin, cue: header.admin }]
      : []),
  ];
  const accountHref = path(user ? "/account" : "/login");
  const accountLabel = user ? header.account : header.login;

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-ink/95 backdrop-blur-sm transition-colors duration-200 ${
          scrolled ? "border-line-soft" : "border-transparent"
        }`}
      >
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-8">
            <Link
              href={path("/")}
              aria-label={header.brand}
              data-cursor="link"
              data-cursor-label={chrome.cursor.home}
              className="flex shrink-0 items-baseline text-chalk"
            >
              <span className="font-display text-[18px] font-semibold leading-none">{header.brand}</span>
            </Link>

            <nav className="hidden items-center gap-6 lg:flex" aria-label={chrome.nav.main}>
              <div className="group relative">
                <Link
                  href={path("/collections/all")}
                  aria-haspopup="true"
                  data-cursor="link"
                  data-cursor-label={chrome.cursor.shop}
                  className="hover-line flex items-center gap-1 py-2 text-[14px] text-mist"
                >
                  {header.shop}
                  <ChevronDown className="h-3.5 w-3.5 text-dim transition-transform duration-200 group-hover:rotate-180" />
                </Link>
                <div className="pointer-events-none absolute start-0 top-full w-[420px] pt-2 opacity-0 transition-[opacity,transform] duration-200 ease-[var(--ease-out-soft)] group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                  <div className="panel p-1.5 shadow-[var(--c-elevate)]">
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={path(`/collections/${category.slug}`)}
                        data-cursor="link"
                        data-cursor-label={`${chrome.cursor.category} · ${category.name}`}
                        className="flex min-h-11 items-center justify-between gap-4 rounded-[8px] px-3 py-2 transition-colors duration-150 hover:bg-surface-2 focus-visible:bg-surface-2"
                      >
                        <span className="min-w-0">
                          <span className="block text-[14px] text-chalk">{category.name}</span>
                          <span className="mt-0.5 block truncate text-[13px] text-dim">
                            {category.description}
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] text-dim tabular-nums">
                          {category.number}
                        </span>
                      </Link>
                    ))}
                    <Link
                      href={path("/collections/all")}
                      data-cursor="link"
                      data-cursor-label={chrome.cursor.shop}
                      className="mt-1 flex min-h-11 items-center justify-between border-t border-line-soft px-3 py-2 text-[13px] text-mist transition-colors duration-150 hover:text-chalk"
                    >
                      {header.all}
                      <span aria-hidden="true">←</span>
                    </Link>
                  </div>
                </div>
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  data-cursor="link"
                  data-cursor-label={link.cue}
                  className="hover-line py-2 text-[14px] text-mist"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              data-cursor="cta"
              data-cursor-label={header.search}
              className="flex h-11 items-center gap-2 rounded-[8px] px-2 text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk sm:px-2.5"
              aria-label={header.search}
            >
              <Search className="h-[18px] w-[18px]" />
              <span className="hidden text-[13px] xl:inline">{header.search}</span>
              <kbd className="hidden rounded-[5px] border border-line px-1.5 py-0.5 font-sans text-[13px] text-dim xl:inline">
                ⌘K
              </kbd>
            </button>

            <Link
              href={switchLocaleHref(locale, pathname)}
              data-cursor-label={chrome.cursor.language}
              className="hidden h-10 items-center gap-1.5 rounded-[8px] px-2 text-[13px] text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk sm:flex"
              aria-label={chrome.locale.switchTo}
              title={chrome.locale.switchTo}
            >
              <Globe className="h-4 w-4" />
              {chrome.locale.other}
            </Link>

            <ThemeToggle />

            {!user && (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href={path("/login")}
                  data-cursor-label={chrome.cursor.login}
                  className="px-2 text-[13px] text-mist transition-colors duration-150 hover:text-chalk"
                >
                  {header.login}
                </Link>
                <Link
                  href={`${path("/login")}?mode=register`}
                  data-cursor-label={chrome.cursor.register}
                  className="inline-flex h-9 items-center rounded-[10px] border border-line px-3 text-[13px] text-chalk transition-colors duration-150 hover:border-dim hover:bg-surface"
                >
                  {header.register}
                </Link>
              </div>
            )}

            <Link
              href={path("/wishlist")}
              data-cursor="link"
              data-cursor-label={chrome.saved.wishlist}
              className="relative hidden h-11 w-11 items-center justify-center rounded-[8px] text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk sm:flex"
              aria-label={chrome.saved.wishlist}
              title={chrome.saved.wishlist}
            >
              <Heart className="h-[18px] w-[18px]" filled={wishlist.length > 0} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal px-1 text-[13px] font-medium leading-none text-ink tabular-nums">
                  {toLocaleDigits(wishlist.length, locale)}
                </span>
              )}
            </Link>

            <Link
              href={accountHref}
              data-cursor="link"
              data-cursor-label={accountLabel}
              className="hidden h-11 w-11 items-center justify-center rounded-[8px] text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk sm:flex"
              aria-label={accountLabel}
              title={accountLabel}
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              data-cursor="cta"
              data-cursor-label={chrome.cursor.bag}
              className="relative flex h-11 items-center gap-1.5 rounded-[8px] px-2 text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk sm:px-2.5"
              aria-label={`${chrome.actions.openBag} · ${count}`}
            >
              <Bag className="h-[18px] w-[18px]" />
              <span className="text-[13px] tabular-nums">{toLocaleDigits(count, locale)}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-[8px] text-mist transition-colors duration-150 hover:bg-surface hover:text-chalk lg:hidden"
              aria-label={header.menu}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={chrome.actions.close}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div
            ref={setMenuPanel}
            role="dialog"
            aria-modal="true"
            aria-label={header.menu}
            className="absolute inset-x-0 top-0 max-h-[92vh] overflow-y-auto border-b border-line bg-ink px-5 pb-8 pt-4 shadow-[var(--c-elevate)]"
          >
            <div className="flex h-12 items-center justify-between">
              <span className="font-display text-[18px] font-semibold">{header.brand}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="-me-2 flex h-11 w-11 items-center justify-center rounded-[8px] text-mist hover:text-chalk"
                aria-label={chrome.actions.close}
              >
                <Close className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex flex-col" aria-label={chrome.nav.mobile}>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={path(`/collections/${category.slug}`)}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between border-b border-line-soft py-3 text-[15px] text-chalk"
                >
                  {category.name}
                  <span className="text-[13px] text-dim tabular-nums">{category.number}</span>
                </Link>
              ))}
              <Link
                href={path("/collections/all")}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center justify-between border-b border-line-soft py-3 text-[15px] text-chalk"
              >
                {header.all}
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center border-b border-line-soft py-3 text-[15px] text-chalk"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href={path("/faq")}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center border-b border-line-soft py-3 text-[15px] text-chalk"
              >
                {header.faq}
              </Link>
              {user ? (
                <Link
                  href={accountHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between border-b border-line-soft py-3 text-[15px] text-chalk"
                >
                  {header.account}
                  <span className="max-w-[45%] truncate text-[13px] text-dim">{user.name}</span>
                </Link>
              ) : (
                <>
                  <Link
                    href={path("/login")}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 items-center border-b border-line-soft py-3 text-[15px] text-chalk"
                  >
                    {header.login}
                  </Link>
                  <Link
                    href={`${path("/login")}?mode=register`}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 items-center border-b border-line-soft py-3 text-[15px] text-signal"
                  >
                    {header.register}
                  </Link>
                </>
              )}
              <Link
                href={path("/wishlist")}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center justify-between border-b border-line-soft py-3 text-[15px] text-chalk"
              >
                {chrome.saved.wishlist}
                {wishlist.length > 0 && (
                  <span className="text-[13px] text-dim tabular-nums">
                    {toLocaleDigits(wishlist.length, locale)}
                  </span>
                )}
              </Link>
              <Link
                href={path("/contact")}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center py-3 text-[15px] text-chalk"
              >
                {header.contact}
              </Link>
            </nav>
            <div className="mt-5 flex items-center justify-between border-t border-line-soft pt-4">
              <Link
                href={switchLocaleHref(locale, pathname)}
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 items-center gap-2 text-[13px] text-mist"
              >
                <Globe className="h-4 w-4" />
                {chrome.locale.other}
              </Link>
              <ThemeToggle />
            </div>
            <p className="mt-3 text-[13px] text-dim">{header.slogan}</p>
          </div>
        </div>
      )}
    </>
  );
}

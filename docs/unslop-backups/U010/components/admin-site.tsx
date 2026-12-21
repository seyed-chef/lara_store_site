"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Eye, EyeOff, ReturnArrow, Search, Sparkle } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import { isHexColor } from "@/lib/accent";
import { DEFAULT_PAGE_COPY } from "@/lib/page-content";
import {
  ACCENTS,
  DEFAULT_HOME_COPY,
  GROUP_LABELS,
  SITE_PAGES,
  SITE_SECTIONS,
  getPath,
  setPath,
  type PageId,
  type SectionId,
  type SiteContent,
  type SiteFieldMeta,
} from "@/lib/site-content";
import type { Locale } from "@/lib/types";
import { toLocaleDigits } from "@/lib/catalog";

const copy = {
  fa: {
    title: "ویرایش سایت",
    lead: "چیدمان و متن صفحهٔ خانه، متن صفحه‌های دربارهٔ لارا، پرسش‌ها و راهنما، متن هدر و فوتر، رنگ و عنوان سایت را از همین‌جا عوض کنید. نیازی به کد نیست و تغییرها پس از ذخیره بلافاصله در سایت دیده می‌شوند.",
    steps: [
      {
        title: "یک بخش را انتخاب کنید",
        body: "در فهرست کنار، بخش‌های صفحهٔ خانه و صفحه‌های داخلی، هدر و فوتر آمده‌اند.",
      },
      {
        title: "متن را عوض کنید",
        body: "هر فیلد همان چیزی است که در سایت دیده می‌شود. فارسی و انگلیسی جدا ذخیره می‌شوند.",
      },
      {
        title: "ذخیره کنید",
        body: "دکمهٔ ذخیره یا Ctrl + S. تغییرها فوری روی سایت می‌روند.",
      },
    ],
    preview: "دیدن سایت",
    accent: "رنگ سایت",
    accentHint: "یکی از رنگ‌های آماده را بزنید یا رنگ دلخواه خودتان را انتخاب کنید. دکمه‌ها و تیترهای رنگی با همین رنگ هماهنگ می‌شوند.",
    custom: "رنگ دلخواه",
    customClear: "برداشتن رنگ دلخواه",
    save: "ذخیرهٔ تغییرها",
    saving: "در حال ذخیره…",
    saved: "ذخیره شد. سایت به‌روز است.",
    failed: "ذخیره نشد. دوباره تلاش کنید.",
    loading: "در حال خواندن…",
    clean: "همهٔ تغییرها ذخیره شده‌اند.",
    dirty: "تغییرهای ذخیره‌نشده دارید.",
    shortcut: "میانبر: Ctrl + S",
    layout: "چیدمان صفحهٔ خانه",
    layoutHint: "با فلش‌ها بخش را جابه‌جا کنید. با چشم، پنهان یا نمایش دهید.",
    pages: "صفحه‌های سایت",
    pagesHint: "متن صفحه‌های داخلی، هدر و فوتر. این‌ها جابه‌جا نمی‌شوند.",
    hidden: "پنهان",
    language: "متن این بخش",
    langFa: "فارسی",
    langEn: "English",
    faFields: "ویرایش متن فارسی",
    enFields: "ویرایش متن انگلیسی",
    seo: "عنوان و توضیح سایت",
    seoHint: "این متن‌ها در تب مرورگر و در نتایج گوگل دیده می‌شوند.",
    seoTitle: "عنوان",
    seoDesc: "توضیح",
    up: "یک پله بالا",
    down: "یک پله پایین",
    show: "نمایش این بخش",
    hide: "پنهان کردن این بخش",
    of: "از",
    sectionsOn: "بخش روشن",
    bidiHint: "متن‌ها با جهت همین زبان ذخیره می‌شوند.",
    search: "جست‌وجو در متن‌ها",
    searchHint: "مثلاً ارسال، گارانتی یا پرسش",
    results: "نتیجه",
    searchEmpty: "چیزی پیدا نشد. کلمهٔ دیگری امتحان کنید.",
    clearSearch: "پاک کردن جست‌وجو",
    reset: "بازگشت به متن اصلی",
    changedFields: "متن عوض شده",
    previewTitle: "پیش‌نمایش سایت",
    previewHint: "نسخهٔ ذخیره‌شدهٔ سایت. برای دیدن تغییرهای تازه، اول ذخیره کنید.",
    previewOpen: "نمایش پیش‌نمایش",
    previewClose: "بستن پیش‌نمایش",
    reload: "بارگذاری دوباره",
    openPage: "دیدن این بخش روی سایت",
    desktop: "دسکتاپ",
    phone: "موبایل",
    frame: "اندازهٔ پیش‌نمایش",
  },
  en: {
    title: "Site editor",
    lead: "Change the homepage layout and text, the About, FAQ and guide pages, the header and footer text, the colour and the page title here. No code is needed, and edits appear on the site right after you save.",
    steps: [
      { title: "Pick a section", body: "The list on the left holds the homepage sections, the inner pages, the header and the footer." },
      { title: "Change the text", body: "Each field is what the site shows. Persian and English are saved separately." },
      { title: "Save", body: "Use the save button or Ctrl + S. The change goes live at once." },
    ],
    preview: "View site",
    accent: "Site colour",
    accentHint: "Pick a ready colour or choose your own. Buttons and gradient headings follow it.",
    custom: "Custom colour",
    customClear: "Remove the custom colour",
    save: "Save changes",
    saving: "Saving…",
    saved: "Saved. The site is up to date.",
    failed: "Could not save. Try again.",
    loading: "Loading…",
    clean: "Every change is saved.",
    dirty: "You have unsaved changes.",
    shortcut: "Shortcut: Ctrl + S",
    layout: "Homepage layout",
    layoutHint: "Use the arrows to move a section. Use the eye to hide or show one.",
    pages: "Site pages",
    pagesHint: "Text for the inner pages, header and footer. These do not move.",
    hidden: "Hidden",
    language: "Text language",
    langFa: "فارسی",
    langEn: "English",
    faFields: "Editing Persian text",
    enFields: "Editing English text",
    seo: "Page title and description",
    seoHint: "These appear in the browser tab and in Google results.",
    seoTitle: "Title",
    seoDesc: "Description",
    up: "Move up",
    down: "Move down",
    show: "Show this section",
    hide: "Hide this section",
    of: "of",
    sectionsOn: "sections on",
    bidiHint: "Text is saved with this language's direction.",
    search: "Search the text",
    searchHint: "For example delivery, warranty or a question",
    results: "results",
    searchEmpty: "Nothing found. Try another word.",
    clearSearch: "Clear the search",
    reset: "Restore the original text",
    changedFields: "edited lines",
    previewTitle: "Site preview",
    previewHint: "The saved site. Save first to see your latest edits.",
    previewOpen: "Show preview",
    previewClose: "Close preview",
    reload: "Reload",
    openPage: "See this part on the site",
    desktop: "Desktop",
    phone: "Phone",
    frame: "Preview size",
  },
};

function GroupHeading({ field, previous, locale }: { field: SiteFieldMeta; previous?: SiteFieldMeta; locale: Locale }) {
  if (previous && previous.group === field.group) return null;
  return (
    <p
      className={`col-span-full text-[10px] tracking-[0.14em] text-dim uppercase ${
        previous ? "mt-2 border-t border-line-soft pt-4" : ""
      }`}
    >
      {GROUP_LABELS[field.group][locale]}
    </p>
  );
}

type View = { kind: "home"; id: SectionId } | { kind: "page"; id: PageId };

/** Number of fields that differ from the saved copy, in both languages. */
function changedIn(current: SiteContent, saved: SiteContent, view: View): number {
  const fields =
    view.kind === "home"
      ? SITE_SECTIONS.find((section) => section.id === view.id)?.fields ?? []
      : SITE_PAGES.find((page) => page.id === view.id)?.fields ?? [];
  return fields.filter((field) =>
    (["fa", "en"] as const).some((code) => {
      const next = view.kind === "home" ? current.copy[code] : current.pages[code][view.id];
      const before = view.kind === "home" ? saved.copy[code] : saved.pages[code][view.id];
      return getPath(next, field.path) !== getPath(before, field.path);
    }),
  ).length;
}

export function AdminSite({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const { path } = useShop();
  const [site, setSite] = useState<SiteContent | null>(null);
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [baseline, setBaseline] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: "home", id: "hero" });
  const [lang, setLang] = useState<Locale>("fa");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [query, setQuery] = useState("");
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [phoneFrame, setPhoneFrame] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch("/api/admin/site", { cache: "no-store" });
        if (!response.ok) throw new Error("load_failed");
        const data = (await response.json()) as { site: SiteContent };
        if (!active) return;
        setSite(data.site);
        setSaved(data.site);
        setBaseline(JSON.stringify(data.site));
      } catch {
        if (active) setNotice({ tone: "error", text: t.failed });
      }
    })();
    return () => {
      active = false;
    };
  }, [t.failed]);

  useEffect(() => {
    if (!notice || notice.tone !== "ok") return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const dirty = useMemo(() => Boolean(site && baseline && JSON.stringify(site) !== baseline), [site, baseline]);
  const totalChanges = useMemo(() => {
    if (!site || !saved) return 0;
    return (
      SITE_SECTIONS.reduce((sum, section) => sum + changedIn(site, saved, { kind: "home", id: section.id }), 0) +
      SITE_PAGES.reduce((sum, page) => sum + changedIn(site, saved, { kind: "page", id: page.id }), 0)
    );
  }, [site, saved]);

  const meta =
    view.kind === "home"
      ? SITE_SECTIONS.find((section) => section.id === view.id) ?? SITE_SECTIONS[0]
      : SITE_PAGES.find((page) => page.id === view.id) ?? SITE_PAGES[0];
  const visibleCount = site?.sections.filter((section) => section.visible).length ?? 0;

  const setField = useCallback(
    (fieldPath: string, value: string) => {
      setSite((current) => {
        if (!current) return current;
        if (view.kind === "home") {
          return { ...current, copy: { ...current.copy, [lang]: setPath(current.copy[lang], fieldPath, value) } };
        }
        return {
          ...current,
          pages: {
            ...current.pages,
            [lang]: { ...current.pages[lang], [view.id]: setPath(current.pages[lang][view.id], fieldPath, value) },
          },
        };
      });
    },
    [lang, view],
  );

  function move(index: number, direction: -1 | 1) {
    setSite((current) => {
      if (!current) return current;
      const target = index + direction;
      if (target < 0 || target >= current.sections.length) return current;
      const sections = [...current.sections];
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return { ...current, sections };
    });
  }

  function toggle(id: SectionId) {
    setSite((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) =>
              section.id === id ? { ...section, visible: !section.visible } : section,
            ),
          }
        : current,
    );
  }

  async function save() {
    if (!site || busy) return;
    if (baseline && JSON.stringify(site) === baseline) return;
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(site),
      });
      if (!response.ok) {
        setNotice({ tone: "error", text: t.failed });
        return;
      }
      const data = (await response.json()) as { site: SiteContent };
      setSite(data.site);
      setSaved(data.site);
      setBaseline(JSON.stringify(data.site));
      setNotice({ tone: "ok", text: t.saved });
      setPreviewKey((key) => key + 1);
    } catch {
      setNotice({ tone: "error", text: t.failed });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!site) {
    return <p className="mt-6 text-[11px] text-dim">{t.loading}</p>;
  }

  const inputClass = "field block py-2 text-[12.5px]";
  const labelClass = "flex flex-col gap-1.5 text-[11px] text-dim";
  const values = view.kind === "home" ? site.copy[lang] : site.pages[lang][view.id];
  const defaults = view.kind === "home" ? DEFAULT_HOME_COPY[lang] : DEFAULT_PAGE_COPY[lang][view.id];

  const needle = query.trim().toLowerCase();
  const matches = (value: string) => !needle || value.toLowerCase().includes(needle);
  const sections = SITE_SECTIONS.filter((section) => {
    if (!needle) return true;
    return (
      matches(section.title.fa) ||
      matches(section.title.en) ||
      section.fields.some(
        (field) =>
          matches(field.label.fa) ||
          matches(field.label.en) ||
          matches(getPath(site.copy.fa, field.path)) ||
          matches(getPath(site.copy.en, field.path)),
      )
    );
  });
  const pages = SITE_PAGES.filter((page) => {
    if (!needle) return true;
    return (
      matches(page.title.fa) ||
      matches(page.title.en) ||
      page.fields.some(
        (field) =>
          matches(field.label.fa) ||
          matches(field.label.en) ||
          matches(getPath(site.pages.fa[page.id], field.path)) ||
          matches(getPath(site.pages.en[page.id], field.path)),
      )
    );
  });
  const resultCount = sections.length + pages.length;

  const previewHref =
    view.kind === "home"
      ? `${path("/")}#section-${view.id}`
      : view.id === "header" || view.id === "footer"
        ? path("/")
        : path(`/${view.id}`);

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[16px]">{t.title}</h2>
          <p className="mt-1 max-w-[640px] text-[11.5px] leading-relaxed text-mist">{t.lead}</p>
        </div>
        <a
          href={path("/")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border border-line px-3 py-2 text-[11px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
        >
          {t.preview}
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      <ol className="mt-5 grid gap-px overflow-hidden border border-line-soft bg-line-soft sm:grid-cols-3">
        {t.steps.map((step, index) => (
          <li key={step.title} className="bg-ink-soft px-4 py-3.5">
            <p className="flex items-center gap-2 text-[11px] text-chalk">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-line text-[9.5px] text-signal tabular-nums">
                {toLocaleDigits(index + 1, locale)}
              </span>
              {step.title}
            </p>
            <p className="mt-1.5 ps-7 text-[10px] leading-relaxed text-dim">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-5 border border-line-soft bg-ink-soft">
        <div className="flex flex-wrap items-end justify-between gap-5 px-4 py-4">
          <div className="min-w-0">
            <p className="eyebrow">{t.accent}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label={t.accent}>
              {ACCENTS.map((accent) => {
                const active = !site.accentColor && site.accent === accent.id;
                return (
                  <button
                    key={accent.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setSite((current) => (current ? { ...current, accent: accent.id, accentColor: null } : current))
                    }
                    className={`flex items-center gap-2 border px-2.5 py-1.5 text-[10.5px] transition-colors ${
                      active
                        ? "border-chalk bg-surface text-chalk"
                        : "border-line text-mist hover:border-mist/40 hover:text-chalk"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ background: accent.swatch }}
                    />
                    {accent[locale]}
                    {active && <Check className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
              <label className="flex items-center gap-2 text-[10.5px] text-mist">
                <input
                  type="color"
                  aria-label={t.custom}
                  value={site.accentColor ?? "#b45309"}
                  onChange={(event) => {
                    setHexDraft(null);
                    setSite((current) => (current ? { ...current, accentColor: event.target.value } : current));
                  }}
                  className="h-7 w-9 cursor-pointer border border-line bg-transparent p-0"
                />
                {t.custom}
              </label>
              <input
                dir="ltr"
                maxLength={7}
                aria-label={t.custom}
                placeholder="#b45309"
                value={hexDraft ?? site.accentColor ?? ""}
                onChange={(event) => {
                  const value = event.target.value.trim();
                  setHexDraft(value);
                  if (isHexColor(value)) {
                    setSite((current) => (current ? { ...current, accentColor: value.toLowerCase() } : current));
                  }
                }}
                onBlur={() => setHexDraft(null)}
                className="field w-[96px] px-2 py-1.5 text-[11px]"
              />
              {site.accentColor && (
                <button
                  type="button"
                  onClick={() => {
                    setHexDraft(null);
                    setSite((current) => (current ? { ...current, accentColor: null } : current));
                  }}
                  className="text-[10px] text-dim transition-colors hover:text-chalk"
                >
                  {t.customClear}
                </button>
              )}
            </div>
            <p className="mt-2 text-[10px] text-dim">{t.accentHint}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-end">
              <p className={`text-[10.5px] ${dirty ? "text-signal" : "text-dim"}`}>{dirty ? t.dirty : t.clean}</p>
              {dirty && totalChanges > 0 && (
                <p className="mt-0.5 text-[9.5px] text-dim tabular-nums">
                  {toLocaleDigits(totalChanges, locale)} {t.changedFields}
                </p>
              )}
              <p className="mt-0.5 text-[9.5px] text-dim">{t.shortcut}</p>
            </div>
            <button
              type="button"
              onClick={() => void save()}
              disabled={!dirty || busy}
              className="btn btn-primary text-[12px] disabled:opacity-50"
            >
              {busy ? t.saving : t.save}
            </button>
          </div>
        </div>

        {notice && (
          <p
            className={`border-t px-4 py-2 text-[11px] ${
              notice.tone === "ok" ? "border-signal/25 text-signal" : "border-signal/40 bg-signal-soft text-signal"
            }`}
            role="status"
          >
            {notice.text}
          </p>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="min-w-0 self-start border border-line-soft bg-ink-soft lg:sticky lg:top-24">
          <div className="border-b border-line-soft p-3">
            <label className="relative block">
              <span className="sr-only">{t.search}</span>
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dim" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.searchHint}
                className="field block w-full py-2 ps-8 text-[11.5px]"
              />
            </label>
            {needle && (
              <p className="mt-1.5 text-[10px] text-dim tabular-nums" role="status">
                {toLocaleDigits(resultCount, locale)} {t.results}
              </p>
            )}
          </div>

          {sections.length > 0 && (
            <>
              <div className="border-b border-line-soft px-4 py-3.5">
                <p className="text-[12.5px] text-chalk">{t.layout}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-dim">{t.layoutHint}</p>
                <p className="mt-2 text-[10px] text-dim tabular-nums">
                  {toLocaleDigits(visibleCount, locale)} {t.of} {toLocaleDigits(site.sections.length, locale)} ·{" "}
                  {t.sectionsOn}
                </p>
              </div>
              <ol>
                {site.sections
                  .map((section, index) => ({ section, index }))
                  .filter(({ section }) => sections.some((item) => item.id === section.id))
                  .map(({ section, index }) => {
                    const sectionMeta = SITE_SECTIONS.find((item) => item.id === section.id);
                    if (!sectionMeta) return null;
                    const active = view.kind === "home" && view.id === section.id;
                    const changes = saved ? changedIn(site, saved, { kind: "home", id: section.id }) : 0;
                    return (
                      <li key={section.id} className="border-b border-line-soft last:border-b-0">
                        <div className={`relative flex items-center gap-1.5 pe-2 transition-colors ${active ? "bg-surface" : ""}`}>
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-0 start-0 w-[2px] ${active ? "bg-signal" : "bg-transparent"}`}
                          />
                          <button
                            type="button"
                            onClick={() => setView({ kind: "home", id: section.id })}
                            aria-current={active ? "true" : undefined}
                            className={`flex min-w-0 flex-1 items-center gap-2.5 py-2.5 ps-4 pe-2 text-start ${
                              section.visible ? "" : "opacity-55"
                            }`}
                          >
                            <span className="w-4 shrink-0 text-[10px] text-dim tabular-nums">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className={`min-w-0 truncate text-[12px] ${active ? "text-chalk" : "text-mist"}`}>
                              {sectionMeta.title[locale]}
                            </span>
                            {changes > 0 && (
                              <span className="shrink-0 border border-signal/40 px-1 py-0.5 text-[9px] text-signal tabular-nums">
                                {toLocaleDigits(changes, locale)}
                              </span>
                            )}
                            {!section.visible && (
                              <span className="shrink-0 border border-line px-1.5 py-0.5 text-[9px] text-dim">{t.hidden}</span>
                            )}
                          </button>
                          <span className="flex shrink-0 items-center">
                            <button
                              type="button"
                              onClick={() => move(index, -1)}
                              disabled={index === 0}
                              aria-label={t.up}
                              title={t.up}
                              className="flex h-7 w-6 items-center justify-center text-dim transition-colors hover:text-chalk disabled:opacity-25"
                            >
                              <ChevronDown className="h-3.5 w-3.5 rotate-180" />
                            </button>
                            <button
                              type="button"
                              onClick={() => move(index, 1)}
                              disabled={index === site.sections.length - 1}
                              aria-label={t.down}
                              title={t.down}
                              className="flex h-7 w-6 items-center justify-center text-dim transition-colors hover:text-chalk disabled:opacity-25"
                            >
                              <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggle(section.id)}
                              aria-label={section.visible ? t.hide : t.show}
                              aria-pressed={!section.visible}
                              title={section.visible ? t.hide : t.show}
                              className={`ms-1 flex h-7 w-7 items-center justify-center transition-colors ${
                                section.visible ? "text-dim hover:text-chalk" : "text-signal"
                              }`}
                            >
                              {section.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                            </button>
                          </span>
                        </div>
                      </li>
                    );
                  })}
              </ol>
            </>
          )}

          {pages.length > 0 && (
            <>
              <div className={`border-b border-line-soft px-4 py-3.5 ${sections.length > 0 ? "border-t" : ""}`}>
                <p className="text-[12.5px] text-chalk">{t.pages}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-dim">{t.pagesHint}</p>
              </div>
              <ul>
                {pages.map((page) => {
                  const active = view.kind === "page" && view.id === page.id;
                  const changes = saved ? changedIn(site, saved, { kind: "page", id: page.id }) : 0;
                  return (
                    <li key={page.id} className="border-b border-line-soft last:border-b-0">
                      <button
                        type="button"
                        onClick={() => setView({ kind: "page", id: page.id })}
                        aria-current={active ? "true" : undefined}
                        className={`relative flex w-full items-center gap-2 py-2.5 ps-4 pe-3 text-start text-[12px] transition-colors ${
                          active ? "bg-surface text-chalk" : "text-mist hover:text-chalk"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 start-0 w-[2px] ${active ? "bg-signal" : "bg-transparent"}`}
                        />
                        <span className="min-w-0 truncate">{page.title[locale]}</span>
                        {changes > 0 && (
                          <span className="ms-auto shrink-0 border border-signal/40 px-1 py-0.5 text-[9px] text-signal tabular-nums">
                            {toLocaleDigits(changes, locale)}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {resultCount === 0 && (
            <p className="px-4 py-5 text-[11px] leading-relaxed text-dim">
              {t.searchEmpty}
              <button type="button" onClick={() => setQuery("")} className="mt-2 block text-[10.5px] text-signal">
                {t.clearSearch}
              </button>
            </p>
          )}
        </aside>

        <div className="min-w-0 border border-line-soft bg-ink-soft">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-[12.5px] text-chalk">{meta.title[locale]}</p>
              <p className="mt-1 max-w-[520px] text-[10px] leading-relaxed text-dim">{meta.hint[locale]}</p>
              <a
                href={previewHref}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-signal hover:underline"
              >
                {t.openPage}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
            <div className="flex shrink-0 border border-line" role="group" aria-label={t.language}>
              {(["fa", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={lang === code}
                  onClick={() => setLang(code)}
                  className={`px-3 py-1.5 text-[10.5px] transition-colors ${
                    lang === code ? "bg-chalk text-ink" : "text-dim hover:text-chalk"
                  }`}
                >
                  {code === "fa" ? t.langFa : t.langEn}
                </button>
              ))}
            </div>
          </div>

          <p className="border-b border-line-soft px-4 py-2 text-[10px] text-dim">
            {lang === "fa" ? t.faFields : t.enFields} · {t.bidiHint}
          </p>

          <div className="grid gap-3.5 p-4 sm:grid-cols-2">
            {meta.fields.map((field, index) => {
              const value = getPath(values, field.path);
              const changed = value !== getPath(defaults, field.path);
              const full = field.kind === "area" || field.group === "meta";
              const inputId = `${view.kind}-${view.id}-${field.path.replaceAll(".", "-")}`;
              return (
                <Fragment key={field.path}>
                  <GroupHeading field={field} previous={meta.fields[index - 1]} locale={locale} />
                  <div className={`${labelClass} ${full ? "sm:col-span-2" : ""}`}>
                    <span className="flex items-center justify-between gap-2">
                      <label htmlFor={inputId} className="flex min-w-0 items-center gap-1.5 text-[11px] text-dim">
                        {changed && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />}
                        <span className="truncate">{field.label[locale]}</span>
                      </label>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {field.kind === "area" && (
                          <span className="text-[9px] text-dim tabular-nums">
                            {toLocaleDigits(value.length, locale)}
                          </span>
                        )}
                        {changed && (
                          <button
                            type="button"
                            onClick={() => setField(field.path, getPath(defaults, field.path))}
                            aria-label={t.reset}
                            title={t.reset}
                            className="flex h-5 w-5 items-center justify-center text-dim transition-colors hover:text-signal"
                          >
                            <ReturnArrow className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </span>
                    </span>
                    {field.kind === "area" ? (
                      <textarea
                        id={inputId}
                        dir={lang === "fa" ? "rtl" : "ltr"}
                        rows={3}
                        maxLength={1600}
                        value={value}
                        onChange={(event) => setField(field.path, event.target.value)}
                        className={`${inputClass} min-h-[84px] resize-y leading-relaxed ${changed ? "border-signal/30" : ""}`}
                      />
                    ) : (
                      <input
                        id={inputId}
                        dir={lang === "fa" ? "rtl" : "ltr"}
                        maxLength={1600}
                        value={value}
                        onChange={(event) => setField(field.path, event.target.value)}
                        className={`${inputClass} ${changed ? "border-signal/30" : ""}`}
                      />
                    )}
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-line-soft bg-ink-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[12.5px] text-chalk">
              <Sparkle className="h-3.5 w-3.5 text-signal" />
              {t.previewTitle}
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-dim">{t.previewHint}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {showPreview && (
              <>
                <div className="flex border border-line" role="group" aria-label={t.frame}>
                  <button
                    type="button"
                    aria-pressed={!phoneFrame}
                    onClick={() => setPhoneFrame(false)}
                    className={`px-2.5 py-1.5 text-[10.5px] transition-colors ${
                      !phoneFrame ? "bg-chalk text-ink" : "text-dim hover:text-chalk"
                    }`}
                  >
                    {t.desktop}
                  </button>
                  <button
                    type="button"
                    aria-pressed={phoneFrame}
                    onClick={() => setPhoneFrame(true)}
                    className={`px-2.5 py-1.5 text-[10.5px] transition-colors ${
                      phoneFrame ? "bg-chalk text-ink" : "text-dim hover:text-chalk"
                    }`}
                  >
                    {t.phone}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewKey((key) => key + 1)}
                  aria-label={t.reload}
                  title={t.reload}
                  className="flex h-8 w-8 items-center justify-center border border-line text-dim transition-colors hover:border-mist/40 hover:text-chalk"
                >
                  <ReturnArrow className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowPreview((value) => !value)}
              aria-expanded={showPreview}
              className="border border-line px-3 py-1.5 text-[10.5px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
            >
              {showPreview ? t.previewClose : t.previewOpen}
            </button>
          </div>
        </div>
        {showPreview && (
          <div className="border-t border-line-soft bg-ink p-3">
            <div className={phoneFrame ? "mx-auto w-[390px] max-w-full" : "w-full"}>
              <iframe
                key={`${previewKey}-${previewHref}`}
                src={previewHref}
                title={t.previewTitle}
                loading="lazy"
                className={`w-full border border-line-soft bg-surface ${phoneFrame ? "h-[640px]" : "h-[560px]"}`}
              />
            </div>
          </div>
        )}
      </div>

      <details className="mt-4 border border-line-soft bg-ink-soft">
        <summary className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5">
          <span>
            <span className="block text-[12.5px] text-chalk">{t.seo}</span>
            <span className="mt-0.5 block text-[10px] text-dim">{t.seoHint}</span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-dim" />
        </summary>
        <div className="grid gap-4 border-t border-line-soft p-4 sm:grid-cols-2">
          {(["fa", "en"] as const).map((code) => (
            <div key={code} className="space-y-3">
              <p className="text-[10px] tracking-[0.14em] text-dim uppercase">{code === "fa" ? t.langFa : t.langEn}</p>
              <label className={labelClass}>
                {t.seoTitle}
                <input
                  dir={code === "fa" ? "rtl" : "ltr"}
                  maxLength={90}
                  value={site.seo[code].title}
                  onChange={(event) =>
                    setSite((current) =>
                      current
                        ? { ...current, seo: { ...current.seo, [code]: { ...current.seo[code], title: event.target.value } } }
                        : current,
                    )
                  }
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                {t.seoDesc}
                <textarea
                  dir={code === "fa" ? "rtl" : "ltr"}
                  rows={3}
                  maxLength={220}
                  value={site.seo[code].description}
                  onChange={(event) =>
                    setSite((current) =>
                      current
                        ? {
                            ...current,
                            seo: { ...current.seo, [code]: { ...current.seo[code], description: event.target.value } },
                          }
                        : current,
                    )
                  }
                  className={`${inputClass} min-h-[76px] resize-y leading-relaxed`}
                />
              </label>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}

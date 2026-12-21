import { DEFAULT_PAGE_COPY, type PageCopy } from "@/lib/page-content";
import { isHexColor } from "@/lib/accent";
import type { Locale } from "@/lib/types";

/**
 * Editable site content. The homepage reads this shape, and the dashboard's
 * site editor writes it back. Defaults below are the store's original copy, so
 * a fresh database with no saved row renders the site exactly as designed.
 */

export interface HomeCopy {
  eyebrow: string;
  titleA: string;
  titleB: string;
  lead: string;
  shop: string;
  guide: string;
  stats: { label: string; value: string }[];
  heroTag: string;
  inFrame: string;
  inFrameValue: string;
  promiseHeading: string;
  promiseLines: string[];
  marquee: string[];
  categoriesEyebrow: string;
  categoriesTitle: string;
  categoriesLink: string;
  explore: string;
  vibeEyebrow: string;
  vibeTitle: string;
  vibeLead: string;
  vibePoints: string[];
  vibeCta: string;
  keycapNote: string;
  selectionEyebrow: string;
  selectionTitle: string;
  selectionLead: string;
  unsure: string;
  unsureTitle: string;
  unsureBody: string;
  guideCta: string;
  philosophyEyebrow: string;
  philosophyTitle: string;
  philosophyBody: string;
  bench: string;
  measureNote: string;
  trustEyebrow: string;
  trustTitle: string;
  trust: { title: string; body: string }[];
  reviewsEyebrow: string;
  reviewsTitle: string;
  vote: string;
  bundleEyebrow: string;
  viewProduct: string;
  bundleSave: string;
  closingTitle: string;
  closingBody: string;
  closingCta: string;
  closingSecondary: string;
  testimonials: { quote: string; name: string; detail: string }[];
}

export const SECTION_IDS = [
  "hero",
  "promises",
  "marquee",
  "categories",
  "vibe",
  "selection",
  "philosophy",
  "trust",
  "reviews",
  "showcase",
  "closing",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export interface SiteSection {
  id: SectionId;
  visible: boolean;
}

export interface SiteSeo {
  title: string;
  description: string;
}

export interface SiteContent {
  accent: AccentId;
  /** Any colour the owner picks; when set it replaces the preset palette. */
  accentColor: string | null;
  sections: SiteSection[];
  copy: Record<Locale, HomeCopy>;
  pages: Record<Locale, PageCopy>;
  seo: Record<Locale, SiteSeo>;
}

export const ACCENT_IDS = ["amber", "sage", "ocean", "plum", "rose", "graphite"] as const;
export type AccentId = (typeof ACCENT_IDS)[number];

/** Swatches the editor shows; the actual tokens live in globals.css. */
export const ACCENTS: { id: AccentId; fa: string; en: string; swatch: string }[] = [
  { id: "amber", fa: "کهربایی", en: "Amber", swatch: "linear-gradient(135deg, #ffc57f, #f5b971 45%, #ff8fb4)" },
  { id: "sage", fa: "سبز مریم‌گلی", en: "Sage", swatch: "linear-gradient(135deg, #b8d99b, #cfe6a8 45%, #8fc7ab)" },
  { id: "ocean", fa: "آبی اقیانوس", en: "Ocean", swatch: "linear-gradient(135deg, #9bd6f2, #b9e4f7 45%, #8fb8e8)" },
  { id: "plum", fa: "بنفش آلو", en: "Plum", swatch: "linear-gradient(135deg, #cebaff, #e4d5ff 45%, #f5c7e0)" },
  { id: "rose", fa: "رز", en: "Rose", swatch: "linear-gradient(135deg, #ffa3b8, #ffd0dc 45%, #ffc57f)" },
  { id: "graphite", fa: "گرافیت", en: "Graphite", swatch: "linear-gradient(135deg, #d9d6cf, #efece5 45%, #bfc3c9)" },
];

const fa: HomeCopy = {
  eyebrow: "گزیده، از ۱۳۹۸ · تهران",
  titleA: "برای مهارت،",
  titleB: "نه ظاهر.",
  lead: "فروشگاهی کوچک از تجهیزاتی که در ساعت ششم هم درست کار می‌کنند، نه فقط در عکس. نُه محصول، هر کدام تا وقتی که نقطهٔ ضعفش پیدا شود تست شده.",
  shop: "دیدن انتخاب لارا",
  guide: "راهنمای خرید",
  stats: [
    { label: "ساعت تست", value: "۲۰۰+" },
    { label: "گارانتی", value: "۱۸ ماه" },
    { label: "امتیاز خریداران", value: "۴٫۸ / ۵" },
  ],
  heroTag: "کارگاه لارا · تهران",
  inFrame: "در قاب",
  inFrameValue: "یک میز، نور غیرمستقیم و کسی که تمرین می‌کند",
  promiseHeading: "چهار قولی که روی همهٔ سفارش‌ها هست",
  promiseLines: [
    "تهران ۲۴ ساعته · شهرستان ۲ تا ۴ روز کاری",
    "۷ روز بازگشت، حتی اگر باز کرده باشید",
    "ضمانت اصالت کالا",
    "درگاه امن بانکی، پرداخت قسطی با اسنپ‌پی",
  ],
  marquee: [
    "دویست ساعت تست پیش از عرضه",
    "ارسال از انبار تهران",
    "گارانتی ۱۸ ماههٔ لارا",
    "پرداخت قسطی با اسنپ‌پی",
    "۷ روز مهلت بازگشت",
    "ضمانت اصالت کالا",
  ],
  categoriesEyebrow: "قفسه‌ها",
  categoriesTitle: "چهار دسته. چیز دیگری وارد نمی‌شود.",
  categoriesLink: "دیدن همهٔ محصولات",
  explore: "کشف کردن",
  vibeEyebrow: "حال‌وهوای بازی",
  vibeTitle: "نور، وقتی معنی داشته باشد.",
  vibeLead:
    "ما طرفدار نورپردازی‌ای هستیم که به فضای بازی شکل بدهد، نه نورپردازی‌ای که جای کیفیت ساخت را بگیرد. این چیدمان با همان وسواس چیده شده؛ فقط حالا شب‌ها هم درست دیده می‌شود.",
  vibePoints: [
    "نور غیرمستقیم پشت میز، بدون تابش روی صفحه",
    "کیبورد با نور هر کلید، قابل خاموش کردن در یک ثانیه",
    "همه‌چیز روی یک پد، بدون کابل روی میز",
  ],
  vibeCta: "دیدن ست‌های آماده",
  keycapNote: "نور هر کلید، قابل خاموش کردن",
  selectionEyebrow: "انتخاب لارا",
  selectionTitle: "چیزهایی که دوباره می‌خریدیم.",
  selectionLead:
    "سه قطعه که بدون هیچ شرطی پیشنهاد می‌کنیم. بقیهٔ مجموعه هم خوب است؛ این‌ها آن‌هایی هستند که خودمان استفاده می‌کنیم.",
  unsure: "مطمئن نیستید؟",
  unsureTitle: "از شکل دستتان شروع کنید.",
  unsureBody:
    "راهنما دربارهٔ گریپ، وزن سوئیچ، ارتفاع میز و دو چیزی که ارزش بیشتر خرج کردن دارند می‌گوید.",
  guideCta: "راهنمای خرید",
  philosophyEyebrow: "چرا فروشگاه کوچک است",
  philosophyTitle: "ترجیح می‌دهیم یک چیز را دو برابر بهتر بفروشیم.",
  philosophyBody:
    "بیشتر فروشگاه‌ها با اضافه کردن رشد می‌کنند. ما با حذف کردن. هر محصول باید از یک آزمون رد شود: بعد از شش ماه استفادهٔ معمولی باز هم پیشنهادش می‌دهیم؟ اگر جواب «شاید» باشد، وارد قفسه نمی‌شود.",
  bench: "کارگاه ۰۲ · تهران",
  measureNote: "هر ادعای عملکردی با اندازه‌گیری پشتیبانی می‌شود: تأخیر کلیک، ردیابی و عمر باتری.",
  trustEyebrow: "چرا اینجا بخرید",
  trustTitle: "سه چیزی که در عکس محصول دیده نمی‌شود.",
  trust: [
    {
      title: "حس دقیق، نه شلوغی",
      body: "ماوس و کیبورد را در بازی واقعی تست می‌کنیم، نه در بنچمارک. آنچه حس می‌کنید مهم‌تر از عدد روی جعبه است.",
    },
    {
      title: "صدا برای شنیدن جزئیات",
      body: "هدست‌ها را با footsteps و دیالوگ تنظیم می‌کنیم. بیسی که همه‌چیز را بپوشاند، مزیت نیست.",
    },
    {
      title: "ارگونومی، نه ژست",
      body: "ارتفاع صفحه، زاویهٔ مچ و تکیه‌گاه کمر را با بدن واقعی می‌سنجیم؛ با آدم‌هایی که روزی هشت ساعت پشت میزند.",
    },
  ],
  reviewsEyebrow: "از خریداران",
  reviewsTitle: "بعد از یک سال چه می‌گویند.",
  vote: "خرید تأییدشده",
  bundleEyebrow: "ست آرام",
  viewProduct: "دیدن محصول",
  bundleSave: "صرفه‌جویی",
  closingTitle: "یک‌بار درست بخرید.",
  closingBody:
    "اگر مطمئن نیستید چه چیزی مناسب شماست، پیام بدهید. ترجیح می‌دهیم از خرید اشتباه منصرفتان کنیم تا اینکه یک سفارش بیشتر بزنیم.",
  closingCta: "مشورت با لارا",
  closingSecondary: "خواندن راهنما",
  testimonials: [
    {
      quote:
        "سه سال است از این فروشگاه خرید می‌کنم و تنها چیزی که عوض شده، پد ماوس است. با هیچ جای دیگری این اتفاق نیفتاده.",
      name: "آرش محمدی",
      detail: "مشتری از ۱۴۰۱",
    },
    {
      quote: "اولین فروشگاهی که منصرفم کرد از خرید گران‌ترین صندلی. بعداً فهمیدم حق با آن‌ها بود.",
      name: "نگار کریمی",
      detail: "خریدار TITAN Evo",
    },
    {
      quote:
        "توضیحات محصول را کسی نوشته که واقعاً استفاده کرده. فقط راهنمای خرید جلوی دو خرید اشتباه را گرفت.",
      name: "پویا حسینی",
      detail: "اول راهنما را می‌خواند",
    },
  ],
};

const en: HomeCopy = {
  eyebrow: "Selective since 2019 · Tehran",
  titleA: "For skill,",
  titleB: "not skin.",
  lead: "A small store of gear chosen for how it performs in the sixth hour, not how it looks in a photograph. Nine products, each tested until we found the compromise.",
  shop: "Shop the selection",
  guide: "Read the buying guide",
  stats: [
    { label: "Hours tested", value: "200+" },
    { label: "Warranty", value: "18 months" },
    { label: "Rated", value: "4.8 / 5" },
  ],
  heroTag: "The Lara bench · Tehran",
  inFrame: "In the frame",
  inFrameValue: "A desk, indirect light and someone putting in the hours",
  promiseHeading: "Four promises on every order",
  promiseLines: [
    "Tehran next day · Iran 2–4 working days",
    "7-day returns, used or not",
    "Authenticity guaranteed",
    "Secure bank gateway, Snapp Pay instalments",
  ],
  marquee: [
    "200 hours of testing",
    "Ships from Tehran",
    "18-month Lara warranty",
    "Snapp Pay instalments",
    "7-day returns",
    "Authenticity guaranteed",
  ],
  categoriesEyebrow: "The shelves",
  categoriesTitle: "Four categories. Nothing else gets in.",
  categoriesLink: "View all products",
  explore: "Explore",
  vibeEyebrow: "The gaming room",
  vibeTitle: "Light, when it means something.",
  vibeLead:
    "We like lighting that shapes a room, not lighting that hides build quality. This setup is put together with the same discipline — it just happens to look right at night too.",
  vibePoints: [
    "Indirect light behind the desk, never on the screen",
    "Per-key backlight, switched off in one second",
    "Everything on one mat, no cables across the desk",
  ],
  vibeCta: "See the bundles",
  keycapNote: "Per-key light, switchable off",
  selectionEyebrow: "Lara's selection",
  selectionTitle: "What we would buy again.",
  selectionLead:
    "Three pieces we recommend without a caveat. The rest of the catalogue is good — these are the ones we use ourselves.",
  unsure: "Not sure yet?",
  unsureTitle: "Start with the shape of your hand.",
  unsureBody:
    "The guide covers grip, switch weight, desk height and the two things worth spending more on.",
  guideCta: "Buying guide",
  philosophyEyebrow: "Why the store is small",
  philosophyTitle: "We would rather sell you one thing twice as good.",
  philosophyBody:
    "Most stores grow by adding. We grow by removing. Every product has to survive the same test: would we still recommend it after six months of ordinary use? If the answer is a maybe, it does not go on the shelf.",
  bench: "Bench 02 · Tehran",
  measureNote: "Every performance claim is backed by a measurement: click latency, tracking and battery life.",
  trustEyebrow: "Why buy here",
  trustTitle: "Three things a product photo cannot show.",
  trust: [
    {
      title: "Precision, not noise",
      body: "We test mice and keyboards in real games, not benchmarks. What your hand feels matters more than the number on the box.",
    },
    {
      title: "Tuned for detail",
      body: "Headsets are tuned with footsteps and dialogue in mind. Bass that covers everything else is not an advantage.",
    },
    {
      title: "Ergonomics, not posture theatre",
      body: "Screen height, wrist angle and lumbar support are checked against real bodies — people who sit at a desk for eight hours.",
    },
  ],
  reviewsEyebrow: "From owners",
  reviewsTitle: "What they say after a year.",
  vote: "Verified purchase",
  bundleEyebrow: "The Quiet Setup",
  viewProduct: "View product",
  bundleSave: "Save",
  closingTitle: "Buy once, properly.",
  closingBody:
    "If you are not sure what suits you, send a message. We would rather talk you out of the wrong purchase than take one more order.",
  closingCta: "Ask Lara",
  closingSecondary: "Read the guide",
  testimonials: [
    {
      quote:
        "Three years in, the only thing I have replaced is a set of mouse feet. That has never happened with gear I bought anywhere else.",
      name: "Arash M.",
      detail: "Customer since 2022",
    },
    {
      quote:
        "The first store that talked me out of the most expensive chair. They were right, and I noticed about a month later.",
      name: "Negar K.",
      detail: "Bought the TITAN Evo",
    },
    {
      quote:
        "Every description reads like someone actually used the thing. The buying guide alone saved me from two bad purchases.",
      name: "Pouya H.",
      detail: "Reads the guide first",
    },
  ],
};

export const DEFAULT_HOME_COPY: Record<Locale, HomeCopy> = { fa, en };

export const DEFAULT_SEO: Record<Locale, SiteSeo> = {
  fa: {
    title: "لارا — برای مهارت، نه ظاهر",
    description:
      "فروشگاه گزیدهٔ تجهیزات گیمینگ در تهران. نُه محصول، دویست ساعت تست پیش از عرضه، ارسال به سراسر ایران و گارانتی ۱۸ ماهه.",
  },
  en: {
    title: "Lara — For skill, not skin",
    description:
      "A selective gaming store in Tehran. Nine products, 200 hours of testing, delivery across Iran and an 18-month warranty.",
  },
};

export const DEFAULT_SECTIONS: SiteSection[] = SECTION_IDS.map((id) => ({ id, visible: true }));

export const DEFAULT_SITE: SiteContent = {
  accent: "amber",
  accentColor: null,
  sections: DEFAULT_SECTIONS,
  copy: DEFAULT_HOME_COPY,
  pages: DEFAULT_PAGE_COPY,
  seo: DEFAULT_SEO,
};

/* --------------------------------------------------------------- editing */

export type FieldKind = "text" | "area";
export type FieldGroup = "head" | "actions" | "media" | "items" | "meta" | "numbers";

export const GROUP_LABELS: Record<FieldGroup, { fa: string; en: string }> = {
  head: { fa: "تیتر و متن", en: "Heading and text" },
  actions: { fa: "دکمه‌ها و لینک‌ها", en: "Buttons and links" },
  media: { fa: "تصویر", en: "Image" },
  items: { fa: "کارت‌ها", en: "Cards" },
  meta: { fa: "برچسب‌ها", en: "Labels" },
  numbers: { fa: "آمار", en: "Numbers" },
};

export interface SiteFieldMeta {
  path: string;
  group: FieldGroup;
  label: { fa: string; en: string };
  kind: FieldKind;
}

export interface SiteSectionMeta {
  id: SectionId;
  title: { fa: string; en: string };
  hint: { fa: string; en: string };
  fields: SiteFieldMeta[];
}

const field = (
  path: string,
  labelFa: string,
  labelEn: string,
  group: FieldGroup = "head",
  kind: FieldKind = "text",
): SiteFieldMeta => ({ path, group, label: { fa: labelFa, en: labelEn }, kind });

export { SITE_PAGES } from "@/lib/page-content";
export type { PageCopy, PageId, SitePageMeta } from "@/lib/page-content";

export const SITE_SECTIONS: SiteSectionMeta[] = [
  {
    id: "hero",
    title: { fa: "بخش نخست (هیرو)", en: "Hero" },
    hint: { fa: "اولین چیزی که بازدیدکننده می‌بیند: تیتر، توضیح و عکس میز.", en: "The first thing a visitor sees: heading, paragraph and the desk photo." },
    fields: [
      field("eyebrow", "متن بالای تیتر", "Text above the heading", "meta"),
      field("titleA", "خط اول تیتر", "Heading, first line"),
      field("titleB", "خط دوم تیتر (رنگی)", "Heading, second line (gradient)"),
      field("lead", "توضیح کوتاه", "Short paragraph", "head", "area"),
      field("shop", "دکمهٔ اصلی", "Main button", "actions"),
      field("guide", "لینک کنار دکمه", "Link next to the button", "actions"),
      field("stats.0.value", "آمار ۱ · عدد", "Stat 1 · value", "numbers"),
      field("stats.0.label", "آمار ۱ · برچسب", "Stat 1 · label", "numbers"),
      field("stats.1.value", "آمار ۲ · عدد", "Stat 2 · value", "numbers"),
      field("stats.1.label", "آمار ۲ · برچسب", "Stat 2 · label", "numbers"),
      field("stats.2.value", "آمار ۳ · عدد", "Stat 3 · value", "numbers"),
      field("stats.2.label", "آمار ۳ · برچسب", "Stat 3 · label", "numbers"),
      field("heroTag", "برچسب روی عکس", "Label on the photo", "media"),
      field("inFrame", "عنوان کادر عکس", "Caption title", "media"),
      field("inFrameValue", "توضیح کادر عکس", "Caption text", "media"),
    ],
  },
  {
    id: "promises",
    title: { fa: "نوار قول‌ها", en: "Promise strip" },
    hint: {
      fa: "چهار قول کوتاه که در یک نوار بی‌پایان تکرار می‌شوند و هیچ‌وقت نمی‌ایستند.",
      en: "Four short promises that repeat in an endless strip and never pause.",
    },
    fields: [
      field("promiseHeading", "عنوان پنهان نوار", "Hidden strip title", "meta"),
      field("promiseLines.0", "قول ۱", "Promise 1", "items"),
      field("promiseLines.1", "قول ۲", "Promise 2", "items"),
      field("promiseLines.2", "قول ۳", "Promise 3", "items"),
      field("promiseLines.3", "قول ۴", "Promise 4", "items"),
    ],
  },
  {
    id: "marquee",
    title: { fa: "نوار متحرک", en: "Marquee" },
    hint: { fa: "شش عبارت کوتاه که آرام از کنار صفحه رد می‌شوند.", en: "Six short phrases that scroll slowly across the page." },
    fields: [0, 1, 2, 3, 4, 5].map((index) =>
      field(`marquee.${index}`, `عبارت ${index + 1}`, `Phrase ${index + 1}`, "items"),
    ),
  },
  {
    id: "categories",
    title: { fa: "دسته‌بندی‌ها", en: "Categories" },
    hint: { fa: "عنوان بخش و متن‌های کنارش. خود چهار دسته در صفحهٔ محصولات مدیریت می‌شوند.", en: "Section heading and its labels. The four categories come from the products data." },
    fields: [
      field("categoriesEyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
      field("categoriesTitle", "تیتر بخش", "Section heading"),
      field("categoriesLink", "لینک کنار تیتر", "Link beside the heading", "actions"),
      field("explore", "متن پایین هر دسته", "Text at the bottom of each card", "actions"),
    ],
  },
  {
    id: "vibe",
    title: { fa: "اتاق بازی", en: "Gaming room" },
    hint: { fa: "بخش عکس شب و سه نکتهٔ کوتاه.", en: "The night photo with three short points." },
    fields: [
      field("vibeEyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
      field("vibeTitle", "تیتر بخش", "Section heading"),
      field("vibeLead", "توضیح", "Paragraph", "head", "area"),
      field("vibePoints.0", "نکتهٔ ۱", "Point 1", "items"),
      field("vibePoints.1", "نکتهٔ ۲", "Point 2", "items"),
      field("vibePoints.2", "نکتهٔ ۳", "Point 3", "items"),
      field("vibeCta", "دکمه", "Button", "actions"),
      field("keycapNote", "برچسب کادر نور کلید", "Keycap caption", "media"),
    ],
  },
  {
    id: "selection",
    title: { fa: "انتخاب لارا", en: "The selection" },
    hint: { fa: "سه محصول پیشنهادی و کارت راهنمای خرید.", en: "Three recommended products and the buying-guide card." },
    fields: [
      field("selectionEyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
      field("selectionTitle", "تیتر بخش", "Section heading"),
      field("selectionLead", "توضیح کنار تیتر", "Paragraph beside the heading", "head", "area"),
      field("unsure", "برچسب کارت راهنما", "Guide card label", "meta"),
      field("unsureTitle", "تیتر کارت راهنما", "Guide card title"),
      field("unsureBody", "توضیح کارت راهنما", "Guide card paragraph", "head", "area"),
      field("guideCta", "دکمهٔ کارت راهنما", "Guide card button", "actions"),
    ],
  },
  {
    id: "philosophy",
    title: { fa: "فلسفهٔ فروشگاه", en: "Philosophy" },
    hint: { fa: "بخش عکس کارگاه و متن بلند دربارهٔ انتخاب محصول.", en: "The bench photo and the long piece about how products are chosen." },
    fields: [
      field("philosophyEyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
      field("philosophyTitle", "تیتر بخش", "Section heading"),
      field("philosophyBody", "متن اصلی", "Body text", "head", "area"),
      field("bench", "برچسب روی عکس", "Label on the photo", "media"),
      field("measureNote", "توضیح کنار نمودار", "Note beside the diagram", "media", "area"),
    ],
  },
  {
    id: "trust",
    title: { fa: "سه دلیل", en: "Three reasons" },
    hint: { fa: "سه کارت با نمودار متحرک. ترتیب نمودارها ثابت است.", en: "Three cards with animated diagrams. The diagram order is fixed." },
    fields: [
      field("trustEyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
      field("trustTitle", "تیتر بخش", "Section heading"),
      field("trust.0.title", "کارت ۱ · تیتر", "Card 1 · title", "items"),
      field("trust.0.body", "کارت ۱ · متن", "Card 1 · text", "items", "area"),
      field("trust.1.title", "کارت ۲ · تیتر", "Card 2 · title", "items"),
      field("trust.1.body", "کارت ۲ · متن", "Card 2 · text", "items", "area"),
      field("trust.2.title", "کارت ۳ · تیتر", "Card 3 · title", "items"),
      field("trust.2.body", "کارت ۳ · متن", "Card 3 · text", "items", "area"),
    ],
  },
  {
    id: "reviews",
    title: { fa: "نظر خریداران", en: "Customer quotes" },
    hint: { fa: "سه نقل‌قول. نظرهای واقعی محصولات جای دیگری هستند.", en: "Three quotes. Real product reviews live in the reviews tab." },
    fields: [
      field("reviewsEyebrow", "برچسب بالای تیتر", "Label above the heading", "meta"),
      field("reviewsTitle", "تیتر بخش", "Section heading"),
      field("vote", "برچسب خرید تأییدشده", "Verified label", "meta"),
      field("testimonials.0.quote", "نقل‌قول ۱", "Quote 1", "items", "area"),
      field("testimonials.0.name", "نقل‌قول ۱ · نام", "Quote 1 · name", "items"),
      field("testimonials.0.detail", "نقل‌قول ۱ · توضیح", "Quote 1 · detail", "items"),
      field("testimonials.1.quote", "نقل‌قول ۲", "Quote 2", "items", "area"),
      field("testimonials.1.name", "نقل‌قول ۲ · نام", "Quote 2 · name", "items"),
      field("testimonials.1.detail", "نقل‌قول ۲ · توضیح", "Quote 2 · detail", "items"),
      field("testimonials.2.quote", "نقل‌قول ۳", "Quote 3", "items", "area"),
      field("testimonials.2.name", "نقل‌قول ۳ · نام", "Quote 3 · name", "items"),
      field("testimonials.2.detail", "نقل‌قول ۳ · توضیح", "Quote 3 · detail", "items"),
    ],
  },
  {
    id: "showcase",
    title: { fa: "اسلاید محصولات", en: "Product showcase" },
    hint: { fa: "اسلاید خودکار انتهای صفحه. محصول‌هایش از فهرست محصولات انتخاب می‌شوند.", en: "The auto-rotating strip near the end. Its products come from the catalogue." },
    fields: [
      field("viewProduct", "دکمهٔ هر اسلاید", "Slide button", "actions"),
      field("bundleSave", "برچسب صرفه‌جویی", "Save label", "meta"),
      field("bundleEyebrow", "برچسب دستهٔ جایگزین", "Fallback category label", "meta"),
    ],
  },
  {
    id: "closing",
    title: { fa: "بخش پایانی", en: "Closing" },
    hint: { fa: "آخرین دعوت صفحه، پیش از فوتر.", en: "The last invitation on the page, before the footer." },
    fields: [
      field("closingTitle", "تیتر", "Heading"),
      field("closingBody", "متن", "Paragraph", "head", "area"),
      field("closingCta", "دکمهٔ اصلی", "Main button", "actions"),
      field("closingSecondary", "دکمهٔ دوم", "Second button", "actions"),
    ],
  },
];

/* ------------------------------------------------------------ read/write */

export function getPath(source: unknown, path: string): string {
  const value = path.split(".").reduce<unknown>((cursor, key) => {
    if (cursor && typeof cursor === "object") return (cursor as Record<string, unknown>)[key];
    return undefined;
  }, source);
  return typeof value === "string" ? value : "";
}

export function setPath<T>(source: T, path: string, value: string): T {
  const clone = structuredClone(source) as Record<string, unknown>;
  const keys = path.split(".");
  let cursor: Record<string, unknown> = clone;
  for (let index = 0; index < keys.length - 1; index += 1) {
    const next = cursor[keys[index]];
    if (!next || typeof next !== "object") return source;
    cursor = next as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
  return clone as T;
}

/**
 * Rebuilds a full site object from whatever was stored. Strings keep their
 * default length limits and any unknown key is dropped, so a bad payload can
 * never break the layout or inject markup.
 */
function mergeValue(definition: unknown, input: unknown): unknown {
  if (typeof definition === "string") {
    if (typeof input !== "string") return definition;
    return input.slice(0, 1600);
  }
  if (Array.isArray(definition)) {
    const list = Array.isArray(input) ? input : [];
    return definition.map((item, index) => mergeValue(item, list[index]));
  }
  if (definition && typeof definition === "object") {
    const source = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {};
    const output: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(definition)) output[key] = mergeValue(value, source[key]);
    return output;
  }
  return definition;
}

function normalizeSections(input: unknown): SiteSection[] {
  const seen = new Set<SectionId>();
  const result: SiteSection[] = [];
  if (Array.isArray(input)) {
    for (const item of input) {
      if (!item || typeof item !== "object") continue;
      const candidate = item as { id?: unknown; visible?: unknown };
      if (!SECTION_IDS.includes(candidate.id as SectionId) || seen.has(candidate.id as SectionId)) continue;
      seen.add(candidate.id as SectionId);
      result.push({ id: candidate.id as SectionId, visible: candidate.visible !== false });
    }
  }
  for (const id of SECTION_IDS) if (!seen.has(id)) result.push({ id, visible: true });
  return result;
}

export function normalizeSite(input: unknown): SiteContent {
  const raw = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {};
  const copyInput = raw.copy && typeof raw.copy === "object" ? (raw.copy as Record<string, unknown>) : {};
  const pagesInput = raw.pages && typeof raw.pages === "object" ? (raw.pages as Record<string, unknown>) : {};
  const seoInput = raw.seo && typeof raw.seo === "object" ? (raw.seo as Record<string, unknown>) : {};
  const accent = ACCENT_IDS.includes(raw.accent as AccentId) ? (raw.accent as AccentId) : "amber";

  return {
    accent,
    accentColor: isHexColor(raw.accentColor) ? raw.accentColor.toLowerCase() : null,
    sections: normalizeSections(raw.sections),
    copy: {
      fa: mergeValue(DEFAULT_HOME_COPY.fa, copyInput.fa) as HomeCopy,
      en: mergeValue(DEFAULT_HOME_COPY.en, copyInput.en) as HomeCopy,
    },
    pages: {
      fa: mergeValue(DEFAULT_PAGE_COPY.fa, pagesInput.fa) as PageCopy,
      en: mergeValue(DEFAULT_PAGE_COPY.en, pagesInput.en) as PageCopy,
    },
    seo: {
      fa: mergeValue(DEFAULT_SEO.fa, seoInput.fa) as SiteSeo,
      en: mergeValue(DEFAULT_SEO.en, seoInput.en) as SiteSeo,
    },
  };
}

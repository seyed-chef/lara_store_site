# نقشهٔ بازطراحی Unslop — فروشگاه لارا

تاریخ: ۱۴۰۵/۰۹/۲۷ (2026-12-18)
وضعیت Git در آغاز: شاخهٔ کاری با تغییرات ثبت‌نشدهٔ قبلی (کد تخفیف، تخفیف محصول، حساب خریدار و…). هیچ Reset/Checkout/Commit انجام نشد.
پشتیبان کامل اولیه: `docs/unslop-backups/baseline/` (کپی `app`, `components`, `lib`) و `docs/unslop-backups/U000-baseline.patch` پس از هر بخش به‌روزرسانی نمی‌شود؛ برای هر شناسه پوشه و Patch جدا ساخته شده است.

## جهت بصری (Direction)

- **محصول:** لارا یک فروشگاه کوچک و گزیده در تهران برای تجهیزات گیمینگ است؛ ماوس، کیبورد، هدست، میز، صندلی و ست‌های آماده برای بازیکنانی که عملکرد و کیفیت ساخت برایشان مهم است.
- **شخصیت:** دقیق، فنی، گرم.
- **جهان:** میز کار در شب تهران؛ سخت‌افزار مات، چراغ برنجی، پد نمدی و برگهٔ مشخصات. پالت کاغذ گرم (`#f7f4ee`) برای تم روشن و گرافیت گرم برای تم تیره.
- **لحظه‌ها:** عکس بزرگ محصول (میز شب) و جدول مشخصات با اعداد هم‌عرض. رنگ فقط در عکس محصول و یک لهجهٔ کهربایی دیده می‌شود.
- **امضای بصری:** خط کوتاه ۲۰×۲ پیکسل کهربایی پیش از برچسب بخش‌ها و آیتم فعال، همراه با شماره‌های فارسی (۰۱، ۰۲) به‌عنوان اطلاعات فرعی.

## مشکلات اصلی یافت‌شده (Audit)

| نشانهٔ Slop | محل |
| --- | --- |
| گرادیان متنی RGB متحرک روی تیتر هیرو | `app/[locale]/page.tsx`، `.rgb-text` در `globals.css` |
| لکه‌های رنگی محو (aurora) پشت هیرو و بخش vibe | `app/[locale]/page.tsx` |
| قاب گرادیان چرخان (rgb-frame)، حلقهٔ نور تنفسی (glow-ring)، نوار RGB متحرک | `site-header`، `showcase-rotator`، `product-purchase`، `search-overlay`، `admin-dashboard`، `cart-drawer` |
| افکت نور دنبال نشانگر (spotlight)، نوار براق (shine)، تیلت سه‌بعدی (data-tilt)، پارالاکس تصویر | `page.tsx`، گلوبال CSS، `cursor-halo` |
| نوارهای متحرک marquee برای وعده‌ها و کلمات | `app/[locale]/page.tsx` |
| انیمیشن‌های حلقه‌ای SVG (چرخش، پالس، اکولایزر، خط‌کشی) | `components/motion.tsx` و استفاده در هیرو، محصول، درباره، راهنما |
| نشانگر چشمک‌زن کنار لوگو و سبد (`anim-ping` / `animate-pulse`) | `site-header`، `product-purchase` |
| فاصلهٔ حروف ۰٫۴۲em روی برند فارسی «لارا» (شکستن اتصال حروف) | `site-header`، `site-footer`، `auth-form` |
| اندازه‌های بسیار کوچک ۹ تا ۱۱ پیکسل (حدود ۴۰۰ مورد) | تقریباً همهٔ کامپوننت‌ها |
| برچسب‌های uppercase با tracking زیاد | `eyebrow`، کارت محصول، مشخصات محصول، فوتر |
| ارقام و متن لاتین بدون عایق‌بندی در RTL (`%` و `+`) | `product-card`، `account-view`، ادمین |
| لینک پرش به محتوا با `left-3` به‌جای logical property | `app/[locale]/layout.tsx` |
| کارت‌ها با هیبرید hover: translate + scale + سایهٔ رنگی | `.lift`، `product-card` |
| گوشه‌های خیلی گرد (۲۰–۲۴px) و سایه‌های سنگین | `globals.css`، کارت‌ها، دراورها |
| گرادیان‌های رنگی روی نوار پیشرفت و ستون نمودار ادمین | `cart-drawer`، `admin-dashboard` |
| نمایشگر نشانگر شناور (CursorHalo) با برچسب فارسی/انگلیسی | `components/cursor-halo.tsx`، `layout.tsx` |

## نقشهٔ تغییرات (به تفکیک شناسه)

| شناسه | بخش | فایل‌ها | اولویت |
| --- | --- | --- | --- |
| U001 | سیستم طراحی، توکن‌ها، تایپوگرافی، RTL | `app/globals.css` | ۱ |
| U002 | چیدمان ریشه و حذف نشانگر شناور | `app/[locale]/layout.tsx` | ۱ |
| U003 | هدر و ناوبری | `components/site-header.tsx` | ۲ |
| U004 | فوتر | `components/site-footer.tsx` | ۲ |
| U005 | صفحهٔ اصلی، هیرو، بخش‌ها، چرخ‌فلک نمایش | `app/[locale]/page.tsx`، `components/showcase-rotator.tsx`، `components/motion.tsx` | ۳ |
| U006 | کارت محصول، صفحهٔ محصول، گالری، خرید | `components/product-card.tsx`، `product-gallery.tsx`، `product-purchase.tsx`، `product-reviews.tsx`، `app/[locale]/product/[slug]/page.tsx` | ۴ |
| U007 | فهرست محصولات، جست‌وجو، سبد خرید | `components/collection-view.tsx`، `search-overlay.tsx`، `cart-drawer.tsx`، `compare-view.tsx`، `gear-finder.tsx`، `recently-viewed.tsx` | ۵ |
| U008 | فرم‌ها، تسویه، ورود، حساب کاربری، پیگیری | `components/checkout-form.tsx`، `auth-form.tsx`، `account-view.tsx`، `wishlist-view.tsx`، `track-view.tsx`، `contact-form.tsx` | ۶ |
| U009 | صفحات ثابت و نتایج پرداخت | `app/[locale]/about`، `contact`، `faq`، `guide`، `payment/result`، `not-found`، `cart`، `login`، `register` | ۷ |
| U010 | داشبورد مدیریت | `components/admin-dashboard.tsx`، `admin-products.tsx`، `admin-site.tsx`، `admin-settings.tsx`، `admin-coupons.tsx`، `admin-product-discounts.tsx`، `admin-ai.tsx` | ۸ |

## اصول اجرا

- منطق Backend، APIها، اسکیمای دیتابیس و داده‌های واقعی تغییر نمی‌کنند.
- هیچ قابلیتی حذف نمی‌شود (کد تخفیف، تخفیف محصول، مقایسه، علاقه‌مندی، پیداکننده، پیگیری، پنل ادمین).
- تغییرات هر شناسه در `docs/unslop-change-log.md` ثبت و در `docs/unslop-backups/Uxxx/` پشتیبان می‌شود.
- حداقل اندازهٔ متن رابط: ۱۳px فارسی، ۱۲px فقط برای اطلاعات فرعی لاتین. حداکثر دو وزن (۴۰۰/۵۰۰ و ۶۰۰ برای تیترها).
- یک لهجهٔ کهربایی، سه نقش متن، خطوط مویی، شعاع ۱۰ برای کنترل‌ها و ۱۴ برای کارت‌ها.
- حرکت فقط برای بازخورد (رنگ/شفافیت/جابه‌جایی ۲px)، یک منحنی `cubic-bezier(0.22, 1, 0.36, 1)`.

## بررسی موبایل

- هدر: منوی کشویی تک‌ستونه، دکمهٔ ۴۴px.
- کارت محصول: دو ستون موبایل با متن ۱۳px و دکمهٔ ۴۴px.
- صفحهٔ محصول: نوار خرید چسبان پایین بدون نوار گرادیانی.
- جدول‌ها و داشبورد ادمین: اسکرول افقی محلی، بدون اسکرول افقی صفحه.

## نتیجهٔ مورد انتظار

سایت بدون گرادیان تزئینی، لکهٔ رنگی، نور دنبال نشانگر، انیمیشن حلقه‌ای و فونت‌های ریز؛ با تایپوگرافی درست فارسی، ارقام هم‌عرض، کارت‌های آرام و هویت «کارگاه شبانه» ارائه شود. تمام مسیرها و قابلیت‌ها سالم بمانند و `npx tsc --noEmit` و ساخت پروژه موفق شوند.

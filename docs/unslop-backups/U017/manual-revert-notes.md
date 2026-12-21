# U017 — تغییرهای دو فایلی که پیش از پشتیبان‌گیری ویرایش شدند

دو فایل زیر هنگام اعمال U017 (A06: هدف لمسی ۴۴px) پس از ساخت پوشهٔ پشتیبان با `sed` ویرایش شدند و کپی قبل از تغییر در این پوشه نیست. متن قبل و بعد برای برگشت دقیق ثبت می‌شود:

## components/compare-view.tsx (خط ۱۲۲)

- قبل: `className="absolute top-1.5 end-1.5 z-10 flex h-8 w-8 items-center justify-center rounded-[6px] border border-line bg-ink/90 ..."`
- بعد: `className="absolute top-1.5 end-1.5 z-10 flex h-11 w-11 items-center justify-center rounded-[6px] border border-field bg-ink/90 ..."`

## app/[locale]/contact/page.tsx (خطوط ۱۱۸، ۱۲۷، ۱۳۶)

- قبل: `className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-line text-mist ..."`
- بعد: `className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-field text-mist ..."`

برای برگشت، کافی است همین رشته‌ها به حالت قبل برگردند.

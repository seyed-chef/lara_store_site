"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

interface AdminCoupon {
  id: string;
  code: string;
  kind: string;
  value: number;
  minSubtotal: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

const copy = {
  fa: {
    title: "کدهای تخفیف",
    lead: "کد بسازید و در سبد خرید به خریدار بدهید. کد درصدی بین ۱ تا ۱۰۰ درصد و کد مبلغی به تومان است. هر کد می‌تواند سقف استفاده و تاریخ انقضا داشته باشد.",
    code: "کد",
    codePlaceholder: "LARA10",
    kind: "نوع",
    percent: "درصدی",
    fixed: "مبلغ ثابت (تومان)",
    value: "مقدار",
    min: "حداقل مبلغ سبد (تومان)",
    maxUses: "سقف استفاده (خالی = نامحدود)",
    expires: "تاریخ انقضا (اختیاری)",
    active: "فعال",
    create: "ساختن کد",
    creating: "در حال ذخیره…",
    created: "کد ساخته شد.",
    save: "ذخیرهٔ تغییرات",
    saving: "در حال ذخیره…",
    updated: "کد ویرایش شد.",
    editing: "در حال ویرایش کد",
    cancel: "انصراف",
    edit: "ویرایش",
    failed: "ذخیره نشد.",
    loading: "در حال خواندن…",
    empty: "هنوز کد تخفیفی نساخته‌اید.",
    used: "استفاده",
    unlimited: "نامحدود",
    noExpiry: "بدون انقضا",
    enable: "فعال‌سازی",
    disable: "غیرفعال‌سازی",
    remove: "حذف",
    confirmDelete: "این کد تخفیف حذف شود؟",
    invalid: "کد و مقدار را درست وارد کنید (کد ۳ تا ۲۴ نویسهٔ انگلیسی).",
    percentMax: "کد درصدی حداکثر ۱۰۰ است.",
    serverErrors: {
      code_taken: "این کد قبلاً ساخته شده است. کد دیگری بزنید.",
      code_invalid: "کد باید ۳ تا ۲۴ نویسهٔ انگلیسی، عدد، خط تیره یا زیرخط باشد.",
      value_invalid: "مقدار کد درصدی حداکثر ۱۰۰ است.",
      date_invalid: "تاریخ انقضا درست نیست.",
      invalid_input: "ورودی‌ها را بررسی کنید.",
      coupon_failed: "ذخیرهٔ کد ممکن نشد. دوباره تلاش کنید.",
      forbidden_origin: "درخواست از این صفحه پذیرفته نشد. صفحه را دوباره باز کنید.",
      server: "خطای سرور: ",
    },
  },
  en: {
    title: "Discount codes",
    lead: "Create a code and share it with buyers at checkout. A percent code takes 1–100% and a fixed code takes a toman amount. Each code can have a usage cap and an expiry date.",
    code: "Code",
    codePlaceholder: "LARA10",
    kind: "Type",
    percent: "Percent",
    fixed: "Fixed amount (toman)",
    value: "Value",
    min: "Minimum bag total (toman)",
    maxUses: "Usage cap (empty = unlimited)",
    expires: "Expiry date (optional)",
    active: "Active",
    create: "Create code",
    creating: "Saving…",
    created: "Code created.",
    save: "Save changes",
    saving: "Saving…",
    updated: "Code updated.",
    editing: "Editing code",
    cancel: "Cancel",
    edit: "Edit",
    failed: "Could not save.",
    loading: "Loading…",
    empty: "No discount codes yet.",
    used: "used",
    unlimited: "unlimited",
    noExpiry: "No expiry",
    enable: "Enable",
    disable: "Disable",
    remove: "Delete",
    confirmDelete: "Delete this discount code?",
    invalid: "Enter a valid code and value (3–24 Latin characters).",
    percentMax: "A percent code cannot exceed 100.",
    serverErrors: {
      code_taken: "A code with this name already exists. Try another one.",
      code_invalid: "Use 3–24 Latin letters, digits, dashes or underscores.",
      value_invalid: "A percent code cannot exceed 100.",
      date_invalid: "The expiry date is not valid.",
      invalid_input: "Please check the fields.",
      coupon_failed: "The code could not be saved. Please try again.",
      forbidden_origin: "The request was rejected. Reload the page and try again.",
      server: "Server error: ",
    },
  },
};

function toDateInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const emptyForm = {
  code: "",
  kind: "PERCENT" as "PERCENT" | "FIXED",
  value: "10",
  minSubtotal: "0",
  maxUses: "",
  expiresAt: "",
  active: true,
};

export function AdminCoupons({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [coupons, setCoupons] = useState<AdminCoupon[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/coupons", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { coupons: AdminCoupon[] };
      setCoupons(data.coupons);
    } catch {
      setError(t.failed);
    }
  }, [t.failed]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Shows the localized meaning of a server error, or the server text itself. */
  function serverError(data: { error?: string; message?: string } | null, fallback: string) {
    if (data?.error && data.error in t.serverErrors) {
      const key = data.error as keyof typeof t.serverErrors;
      if (key !== "server") return t.serverErrors[key];
    }
    if (data?.message) return `${t.serverErrors.server}${data.message}`;
    return fallback;
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(coupon: AdminCoupon) {
    setEditingId(coupon.id);
    setMessage(null);
    setError(null);
    setForm({
      code: coupon.code,
      kind: coupon.kind === "FIXED" ? "FIXED" : "PERCENT",
      value: String(coupon.value),
      minSubtotal: String(coupon.minSubtotal),
      maxUses: coupon.maxUses === null ? "" : String(coupon.maxUses),
      expiresAt: toDateInput(coupon.expiresAt),
      active: coupon.active,
    });
  }

  async function save() {
    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);
    const minSubtotal = Number(form.minSubtotal) || 0;
    const maxUses = form.maxUses.trim() === "" ? null : Number(form.maxUses);
    if (!/^[A-Z0-9_-]{3,24}$/.test(code) || !Number.isFinite(value) || value < 1) {
      setError(t.invalid);
      setMessage(null);
      return;
    }
    if (form.kind === "PERCENT" && value > 100) {
      setError(t.percentMax);
      setMessage(null);
      return;
    }

    const payload = {
      code,
      kind: form.kind,
      value: Math.round(value),
      minSubtotal: Math.max(0, Math.round(minSubtotal)),
      maxUses: maxUses === null ? null : Math.max(1, Math.round(maxUses)),
      active: form.active,
      expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59`).toISOString() : null,
    };

    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const editing = editingId !== null;
      const response = await fetch(
        editing ? `/api/admin/coupons/${editingId}` : "/api/admin/coupons",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => null)) as
        | { error?: string; message?: string }
        | null;
      if (!response.ok) {
        setError(serverError(data, t.failed));
        return;
      }
      setMessage(editing ? t.updated : t.created);
      resetForm();
      await load();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(coupon: AdminCoupon) {
    setError(null);
    setCoupons((current) =>
      current ? current.map((row) => (row.id === coupon.id ? { ...row, active: !row.active } : row)) : current,
    );
    const response = await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active: !coupon.active }),
    }).catch(() => null);
    if (!response?.ok) {
      const data = response ? await response.json().catch(() => null) : null;
      setError(serverError(data, t.failed));
      await load();
    }
  }

  async function remove(coupon: AdminCoupon) {
    if (!window.confirm(t.confirmDelete)) return;
    setError(null);
    const response = await fetch(`/api/admin/coupons/${coupon.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      const data = response ? await response.json().catch(() => null) : null;
      setError(serverError(data, t.failed));
      return;
    }
    if (editingId === coupon.id) resetForm();
    setCoupons((current) => (current ? current.filter((row) => row.id !== coupon.id) : current));
  }

  const inputClass = "field mt-1.5 w-full text-[12px]";

  return (
    <div className="mt-6">
      <h2 className="font-display text-[17px]">{t.title}</h2>
      <p className="mt-2 max-w-[640px] text-[11.5px] leading-relaxed text-dim">{t.lead}</p>

      <div className="mt-5 border border-line-soft bg-ink-soft p-4 md:p-5">
        {editingId && (
          <p className="mb-3 inline-flex items-center gap-2 border-s-2 border-signal bg-signal-soft px-3 py-1.5 text-[11px] text-signal">
            {t.editing}
            <span dir="ltr" className="font-medium">
              {form.code}
            </span>
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="eyebrow">{t.code}</span>
            <input
              value={form.code}
              onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
              placeholder={t.codePlaceholder}
              dir="ltr"
              maxLength={24}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">{t.kind}</span>
            <select
              value={form.kind}
              onChange={(event) => {
                const kind = event.target.value as "PERCENT" | "FIXED";
                setForm((current) => ({
                  ...current,
                  kind,
                  value: kind === "PERCENT" ? "10" : current.kind === "PERCENT" ? "50000" : current.value,
                }));
              }}
              className={inputClass}
            >
              <option value="PERCENT">{t.percent}</option>
              <option value="FIXED">{t.fixed}</option>
            </select>
          </label>
          <label className="block">
            <span className="eyebrow">{t.value}</span>
            <input
              value={form.value}
              onChange={(event) => setForm((current) => ({ ...current, value: event.target.value.replace(/[^\d]/g, "") }))}
              inputMode="numeric"
              dir="ltr"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">{t.min}</span>
            <input
              value={form.minSubtotal}
              onChange={(event) => setForm((current) => ({ ...current, minSubtotal: event.target.value.replace(/[^\d]/g, "") }))}
              inputMode="numeric"
              dir="ltr"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">{t.maxUses}</span>
            <input
              value={form.maxUses}
              onChange={(event) => setForm((current) => ({ ...current, maxUses: event.target.value.replace(/[^\d]/g, "") }))}
              inputMode="numeric"
              dir="ltr"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">{t.expires}</span>
            <input
              type="date"
              value={form.expiresAt}
              onChange={(event) => setForm((current) => ({ ...current, expiresAt: event.target.value }))}
              dir="ltr"
              className={inputClass}
            />
          </label>
          <label className="flex items-end gap-2 pb-2 text-[12px] text-mist">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))}
              className="h-4 w-4 accent-[var(--c-signal)]"
            />
            {t.active}
          </label>
          <div className="flex items-end gap-2">
            <button type="button" onClick={() => void save()} disabled={busy} className="btn btn-primary flex-1 disabled:opacity-60">
              {busy ? (editingId ? t.saving : t.creating) : editingId ? t.save : t.create}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} disabled={busy} className="btn btn-ghost shrink-0 disabled:opacity-60">
                {t.cancel}
              </button>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-3 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal">
            {error}
          </p>
        )}
        {message && <p role="status" className="mt-3 text-[11.5px] text-mist">{message}</p>}
      </div>

      {!coupons ? (
        <p className="mt-5 text-[11.5px] text-dim">{t.loading}</p>
      ) : coupons.length === 0 ? (
        <p className="mt-5 text-[11.5px] text-dim">{t.empty}</p>
      ) : (
        <div className="mt-5 overflow-x-auto border border-line-soft">
          <table className="w-full min-w-[620px] text-start text-[11.5px]">
            <thead className="bg-surface text-[10.5px] text-dim">
              <tr>
                <th className="px-3 py-2.5 text-start font-normal">{t.code}</th>
                <th className="px-3 py-2.5 text-start font-normal">{t.value}</th>
                <th className="px-3 py-2.5 text-start font-normal">{t.min}</th>
                <th className="px-3 py-2.5 text-start font-normal">{t.used}</th>
                <th className="px-3 py-2.5 text-start font-normal">{t.expires}</th>
                <th className="px-3 py-2.5 text-start font-normal" />
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr
                  key={coupon.id}
                  className={`border-t border-line-soft ${editingId === coupon.id ? "bg-surface" : ""}`}
                >
                  <td className="px-3 py-2.5">
                    <span dir="ltr" className="font-medium text-chalk">{coupon.code}</span>
                    {!coupon.active && <span className="ms-2 text-[10px] text-dim">({t.disable})</span>}
                  </td>
                  <td className="px-3 py-2.5 text-mist">
                    {coupon.kind === "PERCENT"
                      ? `${toLocaleDigits(coupon.value, locale)}٪`
                      : formatPrice(coupon.value, locale)}
                  </td>
                  <td className="px-3 py-2.5 text-dim tabular-nums">
                    {coupon.minSubtotal > 0 ? formatPrice(coupon.minSubtotal, locale) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-dim tabular-nums">
                    {toLocaleDigits(coupon.usedCount, locale)} / {coupon.maxUses === null ? t.unlimited : toLocaleDigits(coupon.maxUses, locale)}
                  </td>
                  <td className="px-3 py-2.5 text-dim">
                    {coupon.expiresAt
                      ? new Date(coupon.expiresAt).toLocaleDateString(locale === "fa" ? "fa-IR" : "en-GB")
                      : t.noExpiry}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(coupon)}
                        className="border border-line px-2 py-1 text-[10.5px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
                      >
                        {t.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggle(coupon)}
                        className="border border-line px-2 py-1 text-[10.5px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
                      >
                        {coupon.active ? t.disable : t.enable}
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(coupon)}
                        className="border border-line px-2 py-1 text-[10.5px] text-dim transition-colors hover:border-signal/50 hover:text-signal"
                      >
                        {t.remove}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

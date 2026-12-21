"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Lock, SignOut, Star, Truck, User } from "@/components/icons";
import { useCart } from "@/components/cart-provider";
import { useSession, type SessionUser } from "@/components/session-provider";
import { useShop } from "@/components/shop-provider";
import type { AccountCopy } from "@/lib/account-copy";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

interface OrderItem {
  slug: string;
  name: string;
  variant: string | null;
  unitPrice: number;
  qty: number;
  price?: number;
  image?: string;
  stock?: number;
  available?: boolean;
}

interface Order {
  id: string;
  number: string;
  status: keyof AccountCopy["account"]["statuses"];
  total: number;
  subtotal: number;
  shipping: number;
  discount: number;
  couponCode: string | null;
  createdAt: string;
  paymentMethod: keyof AccountCopy["account"]["payments"];
  shippingMethod: keyof AccountCopy["account"]["shippings"];
  city: string;
  address: string;
  postalCode: string | null;
  note: string | null;
  items: OrderItem[];
}

interface MyReview {
  id: string;
  productSlug: string;
  productName: string;
  rating: number;
  title: string;
  body: string;
  status: keyof AccountCopy["account"]["reviewStatuses"];
  verified: boolean;
  createdAt: string;
}

type Tab = "orders" | "profile" | "reviews";
type Filter = "all" | "active" | "delivered" | "cancelled";

const statusStyles: Record<string, string> = {
  PENDING: "border-amber-500/40 text-amber-400",
  PAID: "border-signal/40 text-signal",
  PACKING: "border-line text-mist",
  SHIPPED: "border-line text-chalk",
  DELIVERED: "border-line-soft text-dim",
  CANCELLED: "border-line-soft text-dim line-through",
};

const STEPS = ["placed", "paid", "packing", "shipped", "delivered"] as const;
const statusStep: Record<string, number> = {
  PENDING: 1,
  PAID: 2,
  PACKING: 3,
  SHIPPED: 4,
  DELIVERED: 5,
};
const activeStatuses = new Set(["PENDING", "PAID", "PACKING", "SHIPPED"]);

function formatDate(value: string, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
      dateStyle: "medium",
    }).format(new Date(value));
  } catch {
    return value.slice(0, 10);
  }
}

export function AccountView({
  locale,
  copy,
  user,
}: {
  locale: Locale;
  copy: AccountCopy["account"];
  user: SessionUser;
}) {
  const router = useRouter();
  const { path } = useShop();
  const { logout, setUser } = useSession();
  const { addLine } = useCart();

  const [tab, setTab] = useState<Tab>("orders");
  const [filter, setFilter] = useState<Filter>("all");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [profile, setProfile] = useState({
    name: user.name,
    phone: user.phone ?? "",
    city: user.city ?? "",
    address: user.address ?? "",
    postalCode: user.postalCode ?? "",
  });
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [reviews, setReviews] = useState<MyReview[] | null>(null);
  const [reviewsFailed, setReviewsFailed] = useState(false);

  // Keep the header in sync even if the page was reached directly after login.
  useEffect(() => {
    setUser(user);
  }, [user, setUser]);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      if (!response.ok) throw new Error("failed");
      const data = (await response.json()) as { orders: Order[] };
      setOrders(data.orders);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const loadReviews = useCallback(async () => {
    setReviewsFailed(false);
    try {
      const response = await fetch(`/api/account/reviews?locale=${locale}`, { cache: "no-store" });
      if (!response.ok) throw new Error("failed");
      const data = (await response.json()) as { reviews: MyReview[] };
      setReviews(data.reviews);
    } catch {
      setReviewsFailed(true);
    }
  }, [locale]);

  useEffect(() => {
    if (tab === "reviews" && reviews === null && !reviewsFailed) void loadReviews();
  }, [tab, reviews, reviewsFailed, loadReviews]);

  const activeCount = useMemo(
    () => (orders ?? []).filter((order) => activeStatuses.has(order.status)).length,
    [orders],
  );
  const deliveredCount = useMemo(
    () => (orders ?? []).filter((order) => order.status === "DELIVERED").length,
    [orders],
  );
  const shownOrders = useMemo(() => {
    const list = orders ?? [];
    if (filter === "all") return list;
    if (filter === "active") return list.filter((order) => activeStatuses.has(order.status));
    if (filter === "delivered") return list.filter((order) => order.status === "DELIVERED");
    return list.filter((order) => order.status === "CANCELLED");
  }, [orders, filter]);

  function errorText(code: string, field?: string) {
    if (code === "invalid_input" && field === "name") return copy.errors.name_invalid;
    return copy.errors[code as keyof typeof copy.errors] ?? copy.errors.generic;
  }

  async function signOut() {
    setSigningOut(true);
    await logout();
    router.push(path("/"));
    router.refresh();
  }

  /** Unpaid bank orders need a way back to the gateway after a cancel. */
  async function payAgain(order: Order) {
    setPayingId(order.id);
    setPayError(null);
    try {
      const response = await fetch("/api/payments/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderNumber: order.number, locale }),
      });
      const data = (await response.json().catch(() => ({}))) as { url?: string };
      if (!response.ok || !data.url) {
        setPayError(copy.payFailed);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setPayError(copy.payFailed);
    } finally {
      setPayingId(null);
    }
  }

  /** Puts still-available items from an old order back in the cart. */
  function reorder(order: Order) {
    const available = order.items.filter((item) => item.available);
    if (available.length === 0) {
      setNotice(copy.reorderNone);
      return;
    }
    setNotice(copy.reorderAdded);
    for (const item of available) {
      addLine(
        {
          slug: item.slug,
          name: item.name,
          price: item.price ?? item.unitPrice,
          image: item.image ?? "/images/hero.jpg",
          variant: item.variant ?? undefined,
          stock: item.stock,
        },
        item.qty,
      );
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileErrors({});
    setProfileError(null);
    setProfileSaved(false);
    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = (await response.json().catch(() => ({}))) as {
        user?: SessionUser;
        error?: string;
        field?: string;
      };
      if (!response.ok || !data.user) {
        const message = errorText(data.error ?? "generic", data.field);
        setProfileError(message);
        if (data.field) setProfileErrors({ [data.field]: message });
        return;
      }
      setUser(data.user);
      setProfile({
        name: data.user.name,
        phone: data.user.phone ?? "",
        city: data.user.city ?? "",
        address: data.user.address ?? "",
        postalCode: data.user.postalCode ?? "",
      });
      setProfileSaved(true);
    } catch {
      setProfileError(copy.errors.network);
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChangingPassword(true);
    setPasswordError(null);
    setPasswordChanged(false);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; field?: string };
      if (!response.ok) {
        setPasswordError(errorText(data.error ?? "generic", data.field));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPasswordChanged(true);
    } catch {
      setPasswordError(copy.errors.network);
    } finally {
      setChangingPassword(false);
    }
  }

  const tabButton = (value: Tab, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setTab(value)}
      aria-current={tab === value ? "page" : undefined}
      className={`-mb-px border-b-2 px-1 pb-3 text-[12px] transition-colors ${
        tab === value
          ? "border-chalk text-chalk"
          : "border-transparent text-dim hover:text-chalk"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="shell py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">{copy.title}</h1>
          <p className="mt-3 max-w-[520px] text-[13px] leading-[1.9] text-mist">{copy.lead}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[300px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-[112px] lg:self-start">
          <div className="border border-line bg-ink-soft p-5">
            <p className="eyebrow">{copy.profile}</p>
            <p className="mt-3 font-display text-[18px] text-chalk">{user.name}</p>
            <p dir="ltr" className="mt-1 truncate text-[12px] text-mist">
              {user.email}
            </p>
            {user.phone && (
              <p dir="ltr" className="mt-1 text-[12px] text-mist tabular-nums">
                {user.phone}
              </p>
            )}
            <span className="mt-3 inline-flex items-center gap-1.5 border border-signal/40 px-2 py-0.5 text-[10px] text-signal">
              <Check className="h-3 w-3" />
              {copy.emailVerified}
            </span>

            <dl className="mt-5 space-y-2 border-t border-line-soft pt-4 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{copy.memberSince}</dt>
                <dd className="text-mist">{formatDate(user.createdAt, locale)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{copy.roleUser}</dt>
                <dd className="text-mist">
                  {user.role === "ADMIN" ? copy.roleAdmin : copy.roleUser}
                </dd>
              </div>
            </dl>

            {user.role === "ADMIN" && (
              <Link href={path("/admin")} className="btn btn-ghost mt-5 w-full text-[12px]">
                {copy.adminPanel}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
            )}

            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="mt-3 flex w-full items-center justify-center gap-2 border border-line px-4 py-2.5 text-[12px] text-mist transition-colors hover:border-mist/40 hover:text-chalk disabled:opacity-60"
            >
              <SignOut className="h-4 w-4 rtl-flip" />
              {signingOut ? copy.loggingOut : copy.logout}
            </button>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="grid grid-cols-3 gap-3">
            {[
              [copy.stats.orders, orders ? orders.length : null],
              [copy.stats.active, orders ? activeCount : null],
              [copy.stats.delivered, orders ? deliveredCount : null],
            ].map(([label, value]) => (
              <div key={String(label)} className="border border-line-soft bg-ink-soft px-4 py-3.5">
                <p className="font-display text-[22px] leading-none text-chalk tabular-nums">
                  {value === null ? "—" : toLocaleDigits(value as number, locale)}
                </p>
                <p className="mt-2 text-[10.5px] text-dim">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex gap-6 border-b border-line">
            {tabButton("orders", copy.tabs.orders)}
            {tabButton("profile", copy.tabs.profile)}
            {tabButton("reviews", copy.tabs.reviews)}
          </div>

          {tab === "orders" && (
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-[16px]">{copy.orders}</h2>
                {orders && orders.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {(["all", "active", "delivered", "cancelled"] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setFilter(value)}
                        className={`border px-2.5 py-1 text-[10.5px] transition-colors ${
                          filter === value
                            ? "border-chalk text-chalk"
                            : "border-line text-dim hover:text-mist"
                        }`}
                      >
                        {copy.filters[value]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {notice && (
                <p role="status" className="mt-4 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal">
                  {notice}
                </p>
              )}

              {failed && (
                <div className="mt-5 border border-line-soft p-6">
                  <p className="text-[12.5px] text-mist">{copy.loadFailed}</p>
                  <button type="button" onClick={() => void load()} className="btn btn-ghost mt-4">
                    {copy.retry}
                  </button>
                </div>
              )}

              {payError && (
                <p
                  role="alert"
                  className="mt-4 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal"
                >
                  {payError}
                </p>
              )}

              {!failed && orders === null && (
                <div className="mt-5 space-y-3">
                  {[0, 1].map((key) => (
                    <div key={key} className="h-[92px] animate-pulse border border-line-soft bg-surface/40" />
                  ))}
                  <p className="text-[11px] text-dim">{copy.loading}</p>
                </div>
              )}

              {!failed && orders && orders.length === 0 && (
                <div className="mt-5 border border-line-soft bg-ink-soft p-8">
                  <Truck className="h-6 w-6 text-dim" />
                  <p className="mt-4 text-[14px] text-chalk">{copy.ordersEmpty}</p>
                  <p className="mt-2 max-w-[400px] text-[12px] leading-[1.9] text-mist">{copy.ordersEmptyBody}</p>
                  <Link href={path("/collections/all")} className="btn btn-primary mt-5">
                    {copy.browse}
                    <ArrowRight className="h-4 w-4 rtl-flip" />
                  </Link>
                </div>
              )}

              {!failed && orders && orders.length > 0 && shownOrders.length === 0 && (
                <p className="mt-5 border border-line-soft bg-ink-soft p-5 text-[12px] text-mist">
                  {copy.filterEmpty}
                </p>
              )}

              <div className="mt-4 divide-y divide-line-soft border-t border-line">
                {shownOrders.map((order) => {
                  const open = openOrder === order.id;
                  const units = order.items.reduce((sum, item) => sum + item.qty, 0);
                  const step = statusStep[order.status] ?? 1;
                  return (
                    <article key={order.id} className="py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex border px-2 py-0.5 text-[10px] ${
                                statusStyles[order.status] ?? "border-line text-mist"
                              }`}
                            >
                              {copy.statuses[order.status] ?? order.status}
                            </span>
                            <span dir="ltr" className="text-[12px] text-chalk tabular-nums">
                              {order.number}
                            </span>
                            <span className="text-[10px] text-dim">{formatDate(order.createdAt, locale)}</span>
                          </div>
                          <p className="mt-1.5 text-[12px] text-mist">
                            {toLocaleDigits(units, locale)} {copy.items} · {formatPrice(order.total, locale)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          {order.status === "PENDING" && order.paymentMethod === "gateway" && (
                            <button
                              type="button"
                              onClick={() => void payAgain(order)}
                              disabled={payingId === order.id}
                              className="btn btn-primary h-8 px-3 text-[11px] disabled:opacity-60"
                            >
                              {payingId === order.id ? copy.paying : copy.payAgain}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setOpenOrder(open ? null : order.id)}
                            aria-expanded={open}
                            className="text-[11px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
                          >
                            {open ? copy.hideOrder : copy.viewOrder}
                          </button>
                        </div>
                      </div>

                      {open && (
                        <div className="mt-4 space-y-4 border border-line-soft bg-ink-soft p-4">
                          {order.status === "CANCELLED" ? (
                            <p className="text-[11.5px] text-dim">{copy.cancelledNote}</p>
                          ) : (
                            <ol className="flex gap-1">
                              {STEPS.map((stepName, index) => {
                                const done = step > index;
                                return (
                                  <li
                                    key={stepName}
                                    className="flex flex-1 flex-col items-center gap-1.5 text-center"
                                  >
                                    <span
                                      className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${
                                        done
                                          ? "border-signal bg-signal-soft text-signal"
                                          : "border-line text-dim"
                                      }`}
                                    >
                                      {done ? (
                                        <Check className="h-3 w-3" />
                                      ) : (
                                        toLocaleDigits(index + 1, locale)
                                      )}
                                    </span>
                                    <span className={`text-[10px] ${done ? "text-mist" : "text-dim"}`}>
                                      {copy.timeline[stepName]}
                                    </span>
                                  </li>
                                );
                              })}
                            </ol>
                          )}

                          <div className="grid gap-4 border-t border-line-soft pt-4 sm:grid-cols-2">
                            <ul className="space-y-2">
                              {order.items.map((item) => (
                                <li
                                  key={`${item.slug}-${item.variant ?? ""}`}
                                  className="flex justify-between gap-3 text-[11.5px]"
                                >
                                  <span className="text-mist">
                                    {toLocaleDigits(item.qty, locale)} × {item.name}
                                    {item.variant ? ` · ${item.variant}` : ""}
                                  </span>
                                  <span className="shrink-0 text-dim tabular-nums">
                                    {formatPrice(item.unitPrice * item.qty, locale)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                            <dl className="space-y-2 text-[11.5px]">
                              <div className="flex justify-between gap-3">
                                <dt className="text-dim">{copy.subtotal}</dt>
                                <dd className="text-mist tabular-nums">{formatPrice(order.subtotal, locale)}</dd>
                              </div>
                              {order.discount > 0 && (
                                <div className="flex justify-between gap-3">
                                  <dt className="text-dim">
                                    {copy.discount}
                                    {order.couponCode ? (
                                      <span dir="ltr" className="ms-1.5 text-[10px]">
                                        ({order.couponCode})
                                      </span>
                                    ) : null}
                                  </dt>
                                  <dd className="text-signal tabular-nums">− {formatPrice(order.discount, locale)}</dd>
                                </div>
                              )}
                              <div className="flex justify-between gap-3">
                                <dt className="text-dim">{copy.shipping}</dt>
                                <dd className="text-mist">
                                  {order.shipping === 0 ? (
                                    <span className="inline-flex items-center gap-1 text-signal">
                                      <Check className="h-3 w-3" />
                                      {formatPrice(0, locale)}
                                    </span>
                                  ) : (
                                    formatPrice(order.shipping, locale)
                                  )}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-dim">{copy.payment}</dt>
                                <dd className="text-mist">{copy.payments[order.paymentMethod]}</dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-dim">{copy.shipping}</dt>
                                <dd className="text-mist">{copy.shippings[order.shippingMethod]}</dd>
                              </div>
                              <div className="flex justify-between gap-3 border-t border-line-soft pt-2">
                                <dt className="text-dim">{copy.total}</dt>
                                <dd className="text-chalk tabular-nums">{formatPrice(order.total, locale)}</dd>
                              </div>
                              <div className="pt-1">
                                <dt className="text-dim">{copy.address}</dt>
                                <dd className="mt-0.5 text-mist">{order.address}</dd>
                                <dd className="text-[10px] text-dim">
                                  {order.city}
                                  {order.postalCode ? ` · ${order.postalCode}` : ""}
                                </dd>
                                {order.note && <dd className="mt-1 text-[10px] text-dim">{order.note}</dd>}
                              </div>
                            </dl>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 border-t border-line-soft pt-3">
                            <button
                              type="button"
                              onClick={() => reorder(order)}
                              className="btn btn-ghost h-8 px-3 text-[11px]"
                            >
                              {copy.reorder}
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="mt-6 space-y-6">
              <form onSubmit={saveProfile} noValidate className="border border-line bg-ink-soft p-5">
                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-4 w-4 text-dim" />
                  <div>
                    <h2 className="font-display text-[15px]">{copy.editTitle}</h2>
                    <p className="mt-1.5 text-[11.5px] leading-[1.9] text-mist">{copy.editLead}</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow">{copy.name}</span>
                    <input
                      value={profile.name}
                      onChange={(event) => setProfile((p) => ({ ...p, name: event.target.value }))}
                      className={`field mt-2 ${profileErrors.name ? "border-signal" : ""}`}
                      maxLength={60}
                      autoComplete="name"
                    />
                    {profileErrors.name && (
                      <span role="alert" className="mt-1.5 block text-[11px] text-signal">
                        {profileErrors.name}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="eyebrow">{copy.phoneOptional}</span>
                    <input
                      dir="ltr"
                      inputMode="tel"
                      value={profile.phone}
                      onChange={(event) => setProfile((p) => ({ ...p, phone: event.target.value }))}
                      className={`field mt-2 tabular-nums ${profileErrors.phone ? "border-signal" : ""}`}
                      placeholder="09121234567"
                      autoComplete="tel"
                      maxLength={15}
                    />
                    {profileErrors.phone && (
                      <span role="alert" className="mt-1.5 block text-[11px] text-signal">
                        {profileErrors.phone}
                      </span>
                    )}
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="eyebrow">{copy.email}</span>
                    <input
                      dir="ltr"
                      value={user.email}
                      readOnly
                      className="field mt-2 cursor-default opacity-70"
                    />
                    <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-dim">
                      <span className="inline-flex items-center gap-1 text-signal">
                        <Check className="h-3 w-3" />
                        {copy.emailVerified}
                      </span>
                      · {copy.emailNote}
                    </span>
                  </label>

                  <label className="block">
                    <span className="eyebrow">{copy.city}</span>
                    <input
                      value={profile.city}
                      onChange={(event) => setProfile((p) => ({ ...p, city: event.target.value }))}
                      className={`field mt-2 ${profileErrors.city ? "border-signal" : ""}`}
                      placeholder={copy.cityPlaceholder}
                      autoComplete="address-level2"
                      maxLength={60}
                    />
                    {profileErrors.city && (
                      <span role="alert" className="mt-1.5 block text-[11px] text-signal">
                        {profileErrors.city}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="eyebrow">{copy.postalField}</span>
                    <input
                      dir="ltr"
                      inputMode="numeric"
                      value={profile.postalCode}
                      onChange={(event) => setProfile((p) => ({ ...p, postalCode: event.target.value }))}
                      className={`field mt-2 tabular-nums ${profileErrors.postalCode ? "border-signal" : ""}`}
                      maxLength={10}
                      autoComplete="postal-code"
                    />
                    {profileErrors.postalCode && (
                      <span role="alert" className="mt-1.5 block text-[11px] text-signal">
                        {profileErrors.postalCode}
                      </span>
                    )}
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="eyebrow">{copy.addressField}</span>
                    <textarea
                      rows={2}
                      value={profile.address}
                      onChange={(event) => setProfile((p) => ({ ...p, address: event.target.value }))}
                      className={`field mt-2 resize-none ${profileErrors.address ? "border-signal" : ""}`}
                      placeholder={copy.addressPlaceholder}
                      autoComplete="street-address"
                      maxLength={400}
                    />
                    {profileErrors.address && (
                      <span role="alert" className="mt-1.5 block text-[11px] text-signal">
                        {profileErrors.address}
                      </span>
                    )}
                  </label>
                </div>

                {profileError && (
                  <p
                    role="alert"
                    className="mt-4 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal"
                  >
                    {profileError}
                  </p>
                )}
                {profileSaved && (
                  <p
                    role="status"
                    className="mt-4 inline-flex items-center gap-1.5 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {copy.profileSaved}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary mt-5 h-9 px-4 text-[12px] disabled:opacity-60"
                >
                  {savingProfile ? copy.savingProfile : copy.saveProfile}
                </button>
              </form>

              <form onSubmit={changePassword} noValidate className="border border-line bg-ink-soft p-5">
                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-4 w-4 text-dim" />
                  <div>
                    <h2 className="font-display text-[15px]">{copy.passwordTitle}</h2>
                    <p className="mt-1.5 text-[11.5px] leading-[1.9] text-mist">{copy.passwordLead}</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow">{copy.currentPassword}</span>
                    <input
                      type="password"
                      dir="ltr"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      className="field mt-2"
                      autoComplete="current-password"
                      maxLength={72}
                    />
                  </label>
                  <label className="block">
                    <span className="eyebrow">{copy.newPassword}</span>
                    <input
                      type="password"
                      dir="ltr"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      className="field mt-2"
                      autoComplete="new-password"
                      maxLength={72}
                    />
                  </label>
                </div>

                {passwordError && (
                  <p
                    role="alert"
                    className="mt-4 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal"
                  >
                    {passwordError}
                  </p>
                )}
                {passwordChanged && (
                  <p
                    role="status"
                    className="mt-4 inline-flex items-center gap-1.5 border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] text-signal"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {copy.passwordChanged}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={changingPassword || !currentPassword || !newPassword}
                  className="btn btn-primary mt-5 h-9 px-4 text-[12px] disabled:opacity-60"
                >
                  {changingPassword ? copy.changingPassword : copy.changePassword}
                </button>
              </form>
            </div>
          )}

          {tab === "reviews" && (
            <div className="mt-6">
              <h2 className="font-display text-[16px]">{copy.reviewsTitle}</h2>
              <p className="mt-1.5 text-[11.5px] text-mist">{copy.reviewsLead}</p>

              {reviewsFailed && (
                <div className="mt-5 border border-line-soft p-6">
                  <p className="text-[12.5px] text-mist">{copy.loadReviewsFailed}</p>
                  <button
                    type="button"
                    onClick={() => void loadReviews()}
                    className="btn btn-ghost mt-4"
                  >
                    {copy.retry}
                  </button>
                </div>
              )}

              {!reviewsFailed && reviews === null && (
                <p className="mt-5 text-[11px] text-dim">{copy.loadingReviews}</p>
              )}

              {!reviewsFailed && reviews && reviews.length === 0 && (
                <div className="mt-5 border border-line-soft bg-ink-soft p-8">
                  <Star className="h-6 w-6 text-dim" />
                  <p className="mt-4 text-[14px] text-chalk">{copy.reviewsEmpty}</p>
                  <p className="mt-2 max-w-[400px] text-[12px] leading-[1.9] text-mist">
                    {copy.reviewsEmptyBody}
                  </p>
                  <Link href={path("/collections/all")} className="btn btn-ghost mt-5">
                    {copy.browse}
                    <ArrowRight className="h-4 w-4 rtl-flip" />
                  </Link>
                </div>
              )}

              {reviews && reviews.length > 0 && (
                <div className="mt-4 divide-y divide-line-soft border-t border-line">
                  {reviews.map((review) => (
                    <article key={review.id} className="py-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((value) => (
                            <Star
                              key={value}
                              filled={value <= review.rating}
                              className={`h-3.5 w-3.5 ${value <= review.rating ? "text-signal" : "text-line"}`}
                            />
                          ))}
                        </div>
                        <span className="border border-line px-2 py-0.5 text-[10px] text-dim">
                          {copy.reviewStatuses[review.status] ?? review.status}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-[13.5px] text-chalk">{review.title}</h3>
                      <p className="mt-1.5 text-[12px] leading-[1.9] text-mist">{review.body}</p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-dim">
                        <span>
                          {review.productName} · {formatDate(review.createdAt, locale)}
                        </span>
                        <Link
                          href={path(`/product/${review.productSlug}`)}
                          className="underline decoration-line underline-offset-4 hover:text-chalk"
                        >
                          {copy.viewProduct}
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

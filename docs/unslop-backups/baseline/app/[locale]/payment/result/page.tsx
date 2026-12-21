import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Shield } from "@/components/icons";
import { accountCopy } from "@/lib/account-copy";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { href, isLocale } from "@/lib/i18n";
import { verifyResultSignature } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "نتیجهٔ پرداخت" : "Payment result",
    robots: { index: false },
  };
}

/**
 * The bank sends the buyer back here after the callback has verified the
 * receipt. Only the number, status and total are shown, never the address.
 */
export default async function PaymentResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string; status?: string; sig?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const { order: number, status, sig } = await searchParams;
  const copy = accountCopy[locale].checkout;
  const account = accountCopy[locale].account;
  const trusted = Boolean(number && verifyResultSignature(number, sig));

  const order = trusted && number
    ? await prisma.order.findUnique({
        where: { number },
        select: {
          number: true,
          status: true,
          total: true,
          paidAt: true,
          gatewayRef: true,
          items: { select: { name: true, qty: true, unitPrice: true, variant: true } },
        },
      })
    : null;

  const paid = order?.status !== "PENDING" && order?.status !== "CANCELLED";
  const failed = status === "failed";
  const heading = !order ? copy.unknownTitle : paid ? copy.paidTitle : copy.failedTitle;
  const body = !order ? copy.unknownBody : paid ? copy.paidBody : copy.failedBody;

  return (
    <div className="shell py-12 md:py-20">
      <div className="relative mx-auto max-w-[620px] overflow-hidden border border-line bg-ink-soft p-8 md:p-12">
        <span
          aria-hidden
          className={`absolute inset-x-0 top-0 h-px ${paid ? "bg-signal" : "bg-line"}`}
        />
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-full border ${
            paid
              ? "border-signal/50 bg-signal-soft text-signal"
              : "border-line bg-surface text-mist"
          }`}
        >
          {paid ? <Check className="h-6 w-6" /> : <Shield className="h-6 w-6" />}
        </span>

        <p className={`eyebrow mt-6 ${paid ? "text-signal" : ""}`}>
          {paid ? copy.paidEyebrow : copy.failedEyebrow}
        </p>
        <h1 className="mt-3 font-display text-[26px] leading-tight">{heading}</h1>
        <p className="mt-3 text-[13px] leading-[1.95] text-mist">{body}</p>

        {order && (
          <dl className="mt-8 space-y-2 border-t border-line-soft pt-5 text-[12.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderNumber}</dt>
              <dd dir="ltr" className="text-chalk tabular-nums">
                {order.number}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderStatus}</dt>
              <dd className="text-mist">
                {account.statuses[order.status as keyof typeof account.statuses] ?? order.status}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-dim">{copy.orderTotal}</dt>
              <dd className="font-display text-[15px] text-chalk tabular-nums">
                {formatPrice(order.total, locale)}
              </dd>
            </div>
            {paid && order.gatewayRef && (
              <div className="flex justify-between gap-4">
                <dt className="text-dim">{copy.reference}</dt>
                <dd dir="ltr" className="text-mist tabular-nums">
                  {order.gatewayRef}
                </dd>
              </div>
            )}
          </dl>
        )}

        {order && (
          <ul className="mt-4 space-y-1.5 border-t border-line-soft pt-4">
            {order.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex justify-between gap-4 text-[11.5px] text-dim">
                <span>
                  {toLocaleDigits(item.qty, locale)} × {item.name}
                  {item.variant ? ` · ${item.variant}` : ""}
                </span>
                <span className="shrink-0 tabular-nums">{formatPrice(item.unitPrice * item.qty, locale)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={href(locale, "/account")} className="btn btn-primary">
            {copy.backToOrders}
            <ArrowRight className="h-4 w-4 rtl-flip" />
          </Link>
          <Link href={href(locale, "/collections/all")} className="btn btn-ghost">
            {copy.continueShopping}
          </Link>
        </div>

        {failed && (
          <p className="mt-6 border-t border-line-soft pt-5 text-[11px] leading-relaxed text-dim">
            {copy.failedBody}
          </p>
        )}
      </div>
    </div>
  );
}

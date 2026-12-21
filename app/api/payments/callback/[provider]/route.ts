import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { gatewayConfig, publicOrigin, resultSignature, verifyPayment } from "@/lib/payments";
import { invalidateProducts } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Where the bank sends the buyer back. The gateway reference stored when the
 * payment opened identifies the order; the amount is re-checked against that
 * row, and only a verified answer marks the order paid.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params;
  const url = new URL(request.url);
  const locale = url.searchParams.get("l") === "en" ? "en" : "fa";
  const origin = publicOrigin(url.origin);
  const resultUrl = (query: string) =>
    NextResponse.redirect(new URL(`/${locale}/payment/result${query}`, origin), 303);
  const orderUrl = (number: string, extra = "") =>
    resultUrl(`?order=${encodeURIComponent(number)}&sig=${resultSignature(number)}${extra}`);

  const config = gatewayConfig();
  if (!config || config.id !== provider) return resultUrl("?status=unavailable");

  const ref =
    provider === "zarinpal"
      ? url.searchParams.get("Authority")
      : url.searchParams.get("trackId");
  if (!ref) return resultUrl("?status=unknown");

  const order = await prisma.order.findFirst({
    where: { gatewayRef: ref, gateway: provider },
    select: { id: true, number: true, total: true, status: true, gatewayRef: true },
  });
  if (!order) return resultUrl("?status=unknown");

  // A refresh of the return page must not verify a second time.
  if (order.status !== "PENDING" && order.status !== "CANCELLED") return orderUrl(order.number);

  try {
    const verified = await verifyPayment(config, order, url.searchParams);
    if (!verified.paid) return orderUrl(order.number, "&status=failed");

    await prisma.$transaction(async (transaction) => {
      // A cancelled order can still be paid if the buyer had the bank page open.
      // Take the stock back (when it is still available) so the sale is honoured.
      if (order.status === "CANCELLED") {
        const key = `inventory:${order.id}`;
        const reservation = await transaction.setting.findUnique({ where: { key } });
        if (reservation?.value === "released") {
          const items = await transaction.orderItem.findMany({
            where: { orderId: order.id },
            select: { slug: true, qty: true },
          });
          for (const item of items) {
            await transaction.product.updateMany({
              where: { slug: item.slug, stock: { gte: item.qty } },
              data: { stock: { decrement: item.qty } },
            });
          }
          await transaction.setting.update({ where: { key }, data: { value: "reserved" } });
        }
      }

      await transaction.order.update({
        where: { id: order.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          ...(verified.reference ? { gatewayRef: verified.reference } : {}),
        },
      });
    });
    invalidateProducts();
    return orderUrl(order.number);
  } catch (error) {
    console.error("payment_verify_failed", error);
    return orderUrl(order.number, "&status=failed");
  }
}

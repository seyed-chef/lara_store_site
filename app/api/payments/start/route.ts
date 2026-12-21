import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isGatewayReady, openPayment, publicOrigin } from "@/lib/payments";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Re-opens the bank page for one of the signed-in buyer's unpaid orders. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const user = await getCurrentUser();
  if (!user) return fail(401, "unauthorized", "Sign in to pay for this order.");

  const limit = rateLimit(`pay:${user.id}:${clientIp(request)}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many attempts. Please wait a few minutes.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  const number = typeof body?.orderNumber === "string" ? body.orderNumber.trim() : "";
  if (!number) return fail(422, "invalid_input", "Expected an order number.");

  if (!isGatewayReady()) return fail(503, "gateway_not_configured", "No gateway is set up yet.");

  const order = await prisma.order.findUnique({ where: { number } });
  if (!order || order.userId !== user.id) return fail(404, "order_not_found", "Order not found.");
  if (order.status !== "PENDING") return fail(409, "order_not_payable", "This order is not awaiting payment.");

  try {
    const locale = body?.locale === "en" ? "en" : "fa";
    const started = await openPayment(order, locale, publicOrigin(new URL(request.url).origin));
    return json({ url: started.redirectUrl });
  } catch (error) {
    console.error("payment_reopen_failed", error);
    return fail(502, "gateway_failed", "The bank page could not be opened.");
  }
}

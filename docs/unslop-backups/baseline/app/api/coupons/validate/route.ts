import { z } from "zod";
import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { checkCoupon, normalizeCouponCode } from "@/lib/coupons";
import { prisma } from "@/lib/db";
import { OrderError, priceLines } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { orderItemSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  code: z.string().trim().min(1).max(24),
  items: z.array(orderItemSchema).min(1).max(20),
  locale: z.enum(["fa", "en"]).optional(),
});

/** Checks a discount code against the current bag without placing an order. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const limit = rateLimit(`coupon:${clientIp(request)}`, 20, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many coupon checks. Try again shortly.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return fail(422, "invalid_input", "Enter a code and a bag.");

  try {
    const priced = await priceLines(parsed.data.items, parsed.data.locale ?? "fa");
    const code = normalizeCouponCode(parsed.data.code);
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    const check = checkCoupon(coupon, priced.subtotal);
    if (!check.ok) return fail(422, check.reason, "This code cannot be used.");

    return json({
      coupon: {
        code,
        kind: check.coupon.kind,
        value: check.coupon.value,
        discount: check.discount,
        subtotal: priced.subtotal,
        total: Math.max(priced.total - check.discount, 0),
      },
    });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.status, error.code, "The bag could not be priced.");
    console.error("coupon_validate_failed", error);
    return fail(500, "coupon_failed", "The code could not be checked.");
  }
}

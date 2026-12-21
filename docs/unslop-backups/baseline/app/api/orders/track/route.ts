import { z } from "zod";
import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { phoneSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const trackSchema = z.object({
  number: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .transform((value) => value.toUpperCase()),
  phone: phoneSchema,
});

/** Public order lookup: the order number plus the phone used at checkout. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`track:${ip}`, 12, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many attempts. Please wait a few minutes.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return fail(422, "invalid_input", "Enter a valid order number and mobile number.");
  }

  const order = await prisma.order.findUnique({
    where: { number: parsed.data.number },
    select: {
      number: true,
      phone: true,
      status: true,
      createdAt: true,
      total: true,
      paymentMethod: true,
      shippingMethod: true,
      city: true,
      items: { select: { name: true, variant: true, qty: true, unitPrice: true } },
    },
  });

  if (!order || order.phone !== parsed.data.phone) {
    return fail(404, "not_found", "No order matches those details.");
  }

  return json({
    order: {
      number: order.number,
      status: order.status,
      createdAt: order.createdAt,
      total: order.total,
      paymentMethod: order.paymentMethod,
      shippingMethod: order.shippingMethod,
      city: order.city,
      items: order.items,
    },
  });
}

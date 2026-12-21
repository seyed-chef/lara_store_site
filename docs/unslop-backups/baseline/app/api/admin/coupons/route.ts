import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { couponInputSchema, firstIssue } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return json({ coupons });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const body = await readJson(request);
  const parsed = couponInputSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the coupon fields.", { field });
  }

  let expiresAt: Date | null = null;
  if (parsed.data.expiresAt) {
    const date = new Date(parsed.data.expiresAt);
    if (Number.isNaN(date.getTime())) return fail(422, "date_invalid", "Invalid expiry date.", { field: "expiresAt" });
    expiresAt = date;
  }

  try {
    const coupon = await prisma.coupon.create({
      data: {
        code: parsed.data.code,
        kind: parsed.data.kind,
        value: parsed.data.value,
        minSubtotal: parsed.data.minSubtotal,
        maxUses: parsed.data.maxUses ?? null,
        active: parsed.data.active,
        expiresAt,
      },
    });
    return json({ coupon }, 201);
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return fail(409, "code_taken", "A coupon with this code already exists.", { field: "code" });
    }
    console.error("coupon_create_failed", error);
    return fail(500, "coupon_failed", "The coupon could not be saved.");
  }
}

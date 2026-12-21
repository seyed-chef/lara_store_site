import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { couponPatchSchema, firstIssue } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Data = {
  code?: string;
  kind?: string;
  value?: number;
  minSubtotal?: number;
  maxUses?: number | null;
  active?: boolean;
  expiresAt?: Date | null;
};

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const { id } = await context.params;
  const body = await readJson(request);
  const parsed = couponPatchSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the coupon fields.", { field });
  }

  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) return fail(404, "not_found", "Coupon not found.");

  const data: Data = {};
  const input = parsed.data;
  // A patch can change only the value or only the kind, so check the merged
  // result: a percent coupon may never exceed 100.
  const nextKind = input.kind ?? existing.kind;
  const nextValue = input.value ?? existing.value;
  if (nextKind === "PERCENT" && nextValue > 100) {
    return fail(422, "value_invalid", "A percent coupon cannot exceed 100.", { field: "value" });
  }
  if (input.code !== undefined) data.code = input.code;
  if (input.kind !== undefined) data.kind = input.kind;
  if (input.value !== undefined) data.value = input.value;
  if (input.minSubtotal !== undefined) data.minSubtotal = input.minSubtotal;
  if (input.maxUses !== undefined) data.maxUses = input.maxUses ?? null;
  if (input.active !== undefined) data.active = input.active;
  if (input.expiresAt !== undefined) {
    if (input.expiresAt === null || input.expiresAt === "") {
      data.expiresAt = null;
    } else {
      const date = new Date(input.expiresAt);
      if (Number.isNaN(date.getTime())) return fail(422, "date_invalid", "Invalid expiry date.", { field: "expiresAt" });
      data.expiresAt = date;
    }
  }

  try {
    const coupon = await prisma.coupon.update({ where: { id }, data });
    return json({ coupon });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2025") return fail(404, "not_found", "Coupon not found.");
    if (code === "P2002") return fail(409, "code_taken", "A coupon with this code already exists.", { field: "code" });
    console.error("coupon_update_failed", error);
    return fail(500, "coupon_failed", "The coupon could not be saved.");
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const { id } = await context.params;
  try {
    await prisma.coupon.delete({ where: { id } });
    return json({ ok: true });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") return fail(404, "not_found", "Coupon not found.");
    console.error("coupon_delete_failed", error);
    return fail(500, "coupon_failed", "The coupon could not be deleted.");
  }
}

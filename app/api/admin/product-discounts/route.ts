import { revalidatePath } from "next/cache";
import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { applyProductDiscount } from "@/lib/products";
import { firstIssue, productDiscountSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Applies a percent discount to several products, or clears it with percent 0. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const body = await readJson(request);
  const parsed = productDiscountSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the discount fields.", { field });
  }

  let endsAt: Date | null = null;
  if (parsed.data.percent > 0 && parsed.data.endsAt) {
    const date = new Date(parsed.data.endsAt);
    if (Number.isNaN(date.getTime())) {
      return fail(422, "date_invalid", "Invalid end date.", { field: "endsAt" });
    }
    endsAt = date;
  }

  try {
    const updated = await applyProductDiscount(
      parsed.data.slugs,
      parsed.data.percent,
      parsed.data.title || null,
      endsAt,
    );
    if (updated === 0) return fail(404, "not_found", "No matching products.");
    revalidatePath("/", "layout");
    return json({ updated });
  } catch (error) {
    console.error("product_discount_failed", error);
    return fail(500, "discount_failed", "The discount could not be saved.");
  }
}

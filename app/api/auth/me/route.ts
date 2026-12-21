import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { getCurrentUser, publicUserSelect } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, profileSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return json({ user });
}

/** Updates the buyer's own profile and saved delivery address. */
export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const user = await getCurrentUser();
  if (!user) return fail(401, "unauthorized", "Sign in to update your account.");

  const limit = rateLimit(`profile:${user.id}`, 20, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many changes. Please wait a few minutes.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const { name, phone, city, address, postalCode } = parsed.data;
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      phone: phone || null,
      city: city || null,
      address: address || null,
      postalCode: postalCode || null,
    },
    select: publicUserSelect,
  });

  return json({ user: updated });
}

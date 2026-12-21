import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { endOtherSessions, getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { changePasswordSchema, firstIssue } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Changes the password from the account page; other devices are signed out. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const user = await getCurrentUser();
  if (!user) return fail(401, "unauthorized", "Sign in to change your password.");

  const limit = rateLimit(`password:${user.id}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many attempts. Please wait a few minutes.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the password rules.", { field });
  }

  const row = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!row || !(await verifyPassword(parsed.data.currentPassword, row.passwordHash))) {
    return fail(422, "wrong_password", "The current password is not correct.", {
      field: "currentPassword",
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });
  await endOtherSessions(user.id);

  return json({ ok: true });
}

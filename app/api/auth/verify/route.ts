import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { publicUserSelect, startSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { consumeCode } from "@/lib/email-code";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, verifyEmailSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Checks the emailed code and, on success, signs the new account in. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`verify:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many code attempts. Please wait a few minutes.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = verifyEmailSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Enter the six-digit code from the email.", { field });
  }

  const { email, code } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email }, select: publicUserSelect });

  if (!user) return fail(400, "code_invalid", "The code is not correct or has expired.");

  const checked = await consumeCode(email, "verify_email", code);
  if (!checked.ok) {
    return fail(400, checked.reason, "The code is not correct or has expired.");
  }

  await prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } });
  await startSession(user.id, { ip, userAgent: request.headers.get("user-agent") });

  return json({ user });
}

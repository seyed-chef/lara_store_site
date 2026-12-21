import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CODE_RESEND_SECONDS, sendCode } from "@/lib/email-code";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, registerSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Creates the account but does not sign it in: a six-digit code goes to the
 * address first, and only /api/auth/verify starts the session. An address that
 * is registered but never confirmed can register again; the newer password and
 * name replace the old ones and a fresh code is sent.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`register:${ip}`, 6, 60 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many accounts created from this address.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const { name, email, password } = parsed.data;
  const locale = body.locale === "en" ? "en" : "fa";

  const perEmail = rateLimit(`code:${email}`, 4, 15 * 60 * 1000);
  if (!perEmail.ok) {
    return fail(429, "rate_limited", "A code was sent recently. Please check your inbox.", {
      retryAfter: perEmail.retryAfterSeconds,
    });
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerified: true },
  });

  if (existing?.emailVerified) {
    return fail(409, "email_taken", "An account already uses this email.");
  }

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { name, passwordHash: await hashPassword(password) },
    });
  } else {
    await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password), role: "USER" },
      select: { id: true },
    });
  }

  const sent = await sendCode(email, "verify_email", locale);
  if (!sent.ok) {
    return fail(
      503,
      sent.reason,
      "The verification email could not be sent. Please try again later.",
    );
  }

  return json(
    {
      pending: "verify_email",
      email,
      resendIn: CODE_RESEND_SECONDS,
      ...(sent.devCode ? { devCode: sent.devCode } : {}),
    },
    201,
  );
}

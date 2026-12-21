import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { CODE_RESEND_SECONDS, sendCode } from "@/lib/email-code";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, resendCodeSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Sends a fresh code. The answer is the same whether or not the address exists,
 * so this endpoint cannot be used to discover accounts.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const byIp = rateLimit(`resend:${ip}`, 10, 15 * 60 * 1000);
  if (!byIp.ok) {
    return fail(429, "rate_limited", "Too many requests. Please wait a few minutes.", {
      retryAfter: byIp.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = resendCodeSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Enter a valid email address.", { field });
  }

  const { email, purpose } = parsed.data;
  const locale = parsed.data.locale ?? "fa";

  const byEmail = rateLimit(`code:${email}`, 4, 15 * 60 * 1000);
  if (!byEmail.ok) {
    return fail(429, "rate_limited", "A code was sent recently. Please check your inbox.", {
      retryAfter: byEmail.retryAfterSeconds,
    });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerified: true },
  });

  // Nothing to send to an unknown address, or one that is already confirmed.
  const worthSending =
    purpose === "reset_password" ? Boolean(user) : Boolean(user && !user.emailVerified);

  if (!worthSending) return json({ ok: true, resendIn: CODE_RESEND_SECONDS });

  const sent = await sendCode(email, purpose, locale);
  if (!sent.ok) {
    return fail(503, sent.reason, "The email could not be sent. Please try again later.");
  }

  return json({
    ok: true,
    resendIn: CODE_RESEND_SECONDS,
    ...(sent.devCode ? { devCode: sent.devCode } : {}),
  });
}

import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { CODE_RESEND_SECONDS, sendCode } from "@/lib/email-code";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, forgotPasswordSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Step one of "forgot my password": email a reset code. Never reveals accounts. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const byIp = rateLimit(`forgot:${ip}`, 8, 30 * 60 * 1000);
  if (!byIp.ok) {
    return fail(429, "rate_limited", "Too many reset requests. Please wait a little.", {
      retryAfter: byIp.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Enter a valid email address.", { field });
  }

  const { email } = parsed.data;
  const locale = parsed.data.locale ?? "fa";

  const byEmail = rateLimit(`code:${email}`, 4, 15 * 60 * 1000);
  if (!byEmail.ok) {
    return fail(429, "rate_limited", "A code was sent recently. Please check your inbox.", {
      retryAfter: byEmail.retryAfterSeconds,
    });
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });

  if (user) {
    const sent = await sendCode(email, "reset_password", locale);
    if (!sent.ok) {
      return fail(503, sent.reason, "The email could not be sent. Please try again later.");
    }
    return json({
      ok: true,
      resendIn: CODE_RESEND_SECONDS,
      ...(sent.devCode ? { devCode: sent.devCode } : {}),
    });
  }

  // Same shape and timing story as a real address.
  return json({ ok: true, resendIn: CODE_RESEND_SECONDS });
}

import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { hashPassword, publicUserSelect, startSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { consumeCode } from "@/lib/email-code";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, resetPasswordSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Step two of "forgot my password": the code and the new password arrive
 * together. Every other session is dropped, then this device is signed in.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`reset:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many attempts. Please wait a few minutes.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const { email, code, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email }, select: publicUserSelect });
  if (!user) return fail(400, "code_invalid", "The code is not correct or has expired.");

  const checked = await consumeCode(email, "reset_password", code);
  if (!checked.ok) {
    return fail(400, checked.reason, "The code is not correct or has expired.");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(password),
        // A reset also confirms the address, since the code reached it.
        emailVerified: new Date(),
      },
    }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);

  await startSession(user.id, { ip, userAgent: request.headers.get("user-agent") });
  return json({ user });
}

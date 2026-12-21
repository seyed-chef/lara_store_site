import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";
import { isMailConfigured, sendMail } from "@/lib/mail";
import { codeEmail, type CodePurpose } from "@/lib/mail-templates";
import type { Locale } from "@/lib/types";

export const CODE_TTL_MS = 10 * 60 * 1000;
export const CODE_MAX_ATTEMPTS = 5;
export const CODE_RESEND_SECONDS = 60;

function secret() {
  return process.env.AUTH_SECRET ?? process.env.DATABASE_URL ?? "lara-local-secret";
}

function hashCode(email: string, purpose: CodePurpose, code: string) {
  return createHmac("sha256", secret()).update(`${email}:${purpose}:${code}`).digest("hex");
}

export function isCodeShape(value: unknown): value is string {
  return typeof value === "string" && /^\d{6}$/.test(value.trim());
}

/** New code replaces older unanswered ones, so only the latest email works. */
export async function issueCode(email: string, purpose: CodePurpose) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expiresAt = new Date(Date.now() + CODE_TTL_MS);

  await prisma.$transaction([
    prisma.emailCode.deleteMany({ where: { email, purpose, consumedAt: null } }),
    prisma.emailCode.create({
      data: { email, purpose, codeHash: hashCode(email, purpose, code), expiresAt },
    }),
  ]);

  return { code, expiresAt };
}

export type CodeCheck =
  | { ok: true }
  | { ok: false; reason: "code_invalid" | "code_expired" | "code_too_many" };

export async function consumeCode(
  email: string,
  purpose: CodePurpose,
  code: string,
): Promise<CodeCheck> {
  const record = await prisma.emailCode.findFirst({
    where: { email, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!record) return { ok: false, reason: "code_invalid" };
  if (record.expiresAt.getTime() <= Date.now()) return { ok: false, reason: "code_expired" };
  if (record.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, reason: "code_too_many" };

  const expected = Buffer.from(record.codeHash, "hex");
  const given = Buffer.from(hashCode(email, purpose, code), "hex");
  const matches = expected.length === given.length && timingSafeEqual(expected, given);

  if (!matches) {
    await prisma.emailCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false, reason: "code_invalid" };
  }

  await prisma.emailCode.update({ where: { id: record.id }, data: { consumedAt: new Date() } });
  return { ok: true };
}

export type SendCodeResult =
  | { ok: true; devCode?: string; expiresInMinutes: number }
  | { ok: false; reason: "mail_not_configured" | "mail_failed" };

/**
 * Issues a code and emails it. Outside production the code is also returned so
 * the flow can be tried without an SMTP account; production never leaks it.
 */
export async function sendCode(
  email: string,
  purpose: CodePurpose,
  locale: Locale,
): Promise<SendCodeResult> {
  const { code } = await issueCode(email, purpose);

  if (!isMailConfigured()) {
    const reason = "mail_not_configured" as const;
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[mail] SMTP is not configured. ${purpose} code for ${email}: ${code}`);
      return { ok: true, devCode: code, expiresInMinutes: CODE_TTL_MS / 60_000 };
    }
    return { ok: false, reason };
  }

  try {
    await sendMail(codeEmail({ to: email, code, purpose, locale }));
  } catch (error) {
    console.error("mail_send_failed", error);
    return { ok: false, reason: "mail_failed" };
  }

  return { ok: true, expiresInMinutes: CODE_TTL_MS / 60_000 };
}

/** Forgets codes that are long past; called when a new one is issued. */
export async function pruneCodes() {
  await prisma.emailCode
    .deleteMany({ where: { expiresAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } })
    .catch(() => undefined);
}

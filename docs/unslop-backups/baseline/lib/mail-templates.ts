import type { Locale } from "@/lib/types";
import type { MailMessage } from "@/lib/mail";

export type CodePurpose = "verify_email" | "reset_password";

export interface CodeCopy {
  subject: (code: string) => string;
  heading: string;
  lead: string;
  codeLabel: string;
  expiry: string;
  ignore: string;
  signature: string;
  footer: string;
}

const copy: Record<Locale, Record<CodePurpose, CodeCopy>> = {
  fa: {
    verify_email: {
      subject: (code) => `کد تأیید حساب لارا: ${code}`,
      heading: "حساب خود را تأیید کنید",
      lead: "برای کامل‌کردن ساخت حساب، این کد را در صفحهٔ ثبت‌نام وارد کنید.",
      codeLabel: "کد تأیید",
      expiry: "این کد ۱۰ دقیقه اعتبار دارد.",
      ignore: "اگر شما حساب نساخته‌اید، این ایمیل را نادیده بگیرید. حسابی ساخته نمی‌شود.",
      signature: "لارا — تجهیزات رومیزی",
      footer: "این ایمیل خودکار است؛ به آن پاسخ ندهید.",
    },
    reset_password: {
      subject: (code) => `کد بازیابی گذرواژهٔ لارا: ${code}`,
      heading: "گذرواژهٔ خود را بازنشانی کنید",
      lead: "این کد را در صفحهٔ «گذرواژهٔ خود را فراموش کرده‌اید» وارد کنید تا گذرواژهٔ تازه بگذارید.",
      codeLabel: "کد بازیابی",
      expiry: "این کد ۱۰ دقیقه اعتبار دارد.",
      ignore: "اگر گذرواژهٔ خود را فراموش نکرده‌اید، کاری لازم نیست؛ گذرواژهٔ فعلی شما معتبر می‌ماند.",
      signature: "لارا — تجهیزات رومیزی",
      footer: "این ایمیل خودکار است؛ به آن پاسخ ندهید.",
    },
  },
  en: {
    verify_email: {
      subject: (code) => `Your Lara verification code: ${code}`,
      heading: "Confirm your account",
      lead: "Enter this code on the sign-up page to finish creating your account.",
      codeLabel: "Verification code",
      expiry: "This code works for 10 minutes.",
      ignore: "If you did not sign up, ignore this email. No account will be created.",
      signature: "Lara — desk-grade gear",
      footer: "This message is automatic; please do not reply.",
    },
    reset_password: {
      subject: (code) => `Your Lara password reset code: ${code}`,
      heading: "Reset your password",
      lead: "Enter this code on the password reset page to choose a new password.",
      codeLabel: "Reset code",
      expiry: "This code works for 10 minutes.",
      ignore: "If you did not ask for a reset, do nothing. Your current password still works.",
      signature: "Lara — desk-grade gear",
      footer: "This message is automatic; please do not reply.",
    },
  },
};

export function codeEmail({
  to,
  code,
  purpose,
  locale,
}: {
  to: string;
  code: string;
  purpose: CodePurpose;
  locale: Locale;
}): MailMessage {
  const text = copy[locale][purpose];
  const dir = locale === "fa" ? "rtl" : "ltr";
  const align = locale === "fa" ? "right" : "left";
  const font = locale === "fa" ? "Tahoma, Arial, sans-serif" : "Helvetica, Arial, sans-serif";

  const html = `<!doctype html>
<html dir="${dir}" lang="${locale}">
  <body style="margin:0;padding:24px;background:#f4f4f2;font-family:${font};color:#1b1b19;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e2e2dd;">
          <tr><td style="padding:28px 28px 0;font-size:12px;letter-spacing:.42em;font-weight:700;">LARA</td></tr>
          <tr><td style="padding:18px 28px 0;text-align:${align};">
            <h1 style="margin:0;font-size:20px;line-height:1.6;">${text.heading}</h1>
            <p style="margin:10px 0 0;font-size:13px;line-height:1.9;color:#4a4a45;">${text.lead}</p>
          </td></tr>
          <tr><td style="padding:22px 28px;">
            <div style="border:1px solid #e2e2dd;background:#fafaf7;padding:18px;text-align:center;">
              <div style="font-size:11px;color:#6b6b64;">${text.codeLabel}</div>
              <div dir="ltr" style="margin-top:8px;font-size:34px;letter-spacing:.32em;font-weight:700;font-family:Menlo,Consolas,monospace;">${code}</div>
            </div>
            <p style="margin:14px 0 0;font-size:12px;line-height:1.9;color:#6b6b64;">${text.expiry}</p>
          </td></tr>
          <tr><td style="padding:0 28px 28px;text-align:${align};">
            <p style="margin:0;font-size:12px;line-height:1.9;color:#6b6b64;">${text.ignore}</p>
            <p style="margin:18px 0 0;font-size:12px;color:#1b1b19;">${text.signature}</p>
          </td></tr>
          <tr><td style="padding:14px 28px;border-top:1px solid #eeeeea;font-size:11px;color:#8a8a82;">${text.footer}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const plain = `${text.heading}\n\n${text.lead}\n\n${text.codeLabel}: ${code}\n\n${text.expiry}\n${text.ignore}\n\n${text.signature}\n`;

  return { to, subject: text.subject(code), text: plain, html };
}

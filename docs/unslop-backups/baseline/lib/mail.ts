import { lookup } from "node:dns/promises";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * One SMTP transport for the whole server. Configure it with the environment
 * variables below; every Iranian email host (Liara, Mailerino, Pakat, cPanel
 * mailboxes) speaks the same SMTP dialect, so nothing else changes.
 *
 *   SMTP_HOST      smtp.example.com
 *   SMTP_PORT      465 (TLS) or 587 (STARTTLS); 2525 if the host blocks 587
 *   SMTP_USER      the full mailbox address
 *   SMTP_PASS      its password
 *   MAIL_FROM      "Lara <no-reply@example.com>" (must be an address you added)
 */
export interface MailConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  secure: boolean;
}

export function mailConfig(): MailConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT ?? 465);
  const from = process.env.MAIL_FROM?.trim() || user;
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "1" : port === 465;
  return { host, port: Number.isFinite(port) ? port : 465, user, pass, from, secure };
}

export function isMailConfigured() {
  return mailConfig() !== null;
}

let transporter: Transporter | null = null;
let transporterKey = "";

/**
 * Nodemailer asks the DNS library (c-ares) for the address, and that lookup
 * times out on some Windows/ISP setups even when the system resolver works.
 * Resolve with the system resolver first and hand nodemailer the address.
 */
async function resolveHost(host: string) {
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");
  if (isIp) return host;
  try {
    const { address } = await lookup(host, { family: 4 });
    return address;
  } catch {
    return host;
  }
}

async function transport(config: MailConfig) {
  // A module-level transport keeps the TCP pool warm between codes.
  const address = await resolveHost(config.host);
  const key = `${config.host}:${config.port}:${config.user}`;
  if (transporter && transporterKey === key) return transporter;
  transporter = nodemailer.createTransport({
    host: address,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    // The name on the certificate must still match the real host, not the IP.
    tls: {
      servername: config.host,
      // Iranian hosts often run a self-signed certificate on the mailbox server.
      rejectUnauthorized: process.env.SMTP_ALLOW_SELF_SIGNED !== "1",
    },
    connectionTimeout: 12_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  transporterKey = key;
  return transporter;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Sends one message. Throws the SMTP error so the route can answer honestly. */
export async function sendMail(message: MailMessage) {
  const config = mailConfig();
  if (!config) throw new Error("mail_not_configured");
  const sender = await transport(config);
  await sender.sendMail({
    from: config.from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}

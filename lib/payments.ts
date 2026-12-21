import { createHmac, timingSafeEqual } from "node:crypto";
import type { Order } from "@prisma/client";
import { prisma } from "@/lib/db";

/**
 * Iranian payment gateways, behind one interface.
 *
 * Pick one with PAYMENT_GATEWAY=zarinpal|zibal. Both take a payment request,
 * send the buyer to the bank page, and are verified on the return trip; the
 * amount is always read from the order row, never from the browser.
 *
 * Sandbox: PAYMENT_SANDBOX=1 (Zarinpal sandbox host; Zibal's public test
 * merchant "zibal"), so the whole flow can be tried before the real keys exist.
 */
export type GatewayId = "zarinpal" | "zibal";

export interface GatewayConfig {
  id: GatewayId;
  merchant: string;
  sandbox: boolean;
}

export function gatewayConfig(): GatewayConfig | null {
  const id = process.env.PAYMENT_GATEWAY?.trim().toLowerCase();
  if (id !== "zarinpal" && id !== "zibal") return null;

  const sandbox = process.env.PAYMENT_SANDBOX === "1" || process.env.NODE_ENV !== "production";

  if (id === "zarinpal") {
    const merchant = process.env.ZARINPAL_MERCHANT_ID?.trim();
    if (!merchant) return null;
    return { id, merchant, sandbox };
  }

  const merchant = process.env.ZIBAL_MERCHANT?.trim() || (sandbox ? "zibal" : "");
  if (!merchant) return null;
  return { id, merchant, sandbox };
}

export function isGatewayReady() {
  return gatewayConfig() !== null;
}

/**
 * Public address used in the bank's return link. Set SITE_URL in production so
 * the callback never points at an internal host such as localhost.
 */
export function publicOrigin(requestOrigin: string) {
  const configured = process.env.SITE_URL?.trim();
  return configured ? configured.replace(/\/+$/, "") : requestOrigin;
}

/**
 * Short signature on the return link so the result page only shows an order to
 * the browser that just came back from the gateway, not to anyone guessing
 * order numbers.
 */
function resultSecret() {
  return process.env.AUTH_SECRET ?? process.env.DATABASE_URL ?? "lara-local-secret";
}

export function resultSignature(number: string) {
  return createHmac("sha256", resultSecret()).update(`result:${number}`).digest("hex").slice(0, 24);
}

export function verifyResultSignature(number: string, signature: string | undefined) {
  if (!signature) return false;
  const expected = Buffer.from(resultSignature(number));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export class PaymentError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new PaymentError("gateway_bad_response");
  }
}

function zarinpalBase(sandbox: boolean) {
  return sandbox ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com";
}

export interface StartInput {
  order: Pick<Order, "number" | "total" | "customerName" | "phone" | "email">;
  locale: "fa" | "en";
  /** Public origin, e.g. https://lara.ir — used to build the return address. */
  origin: string;
}

export interface StartResult {
  redirectUrl: string;
  ref: string;
}

/** Opens a payment session and returns the bank page to send the buyer to. */
export async function startPayment(config: GatewayConfig, input: StartInput): Promise<StartResult> {
  const callbackUrl = `${input.origin}/api/payments/callback/${config.id}?l=${input.locale}`;
  const description =
    input.locale === "fa"
      ? `سفارش ${input.order.number} — لارا`
      : `Order ${input.order.number} — Lara`;

  if (config.id === "zarinpal") {
    const base = zarinpalBase(config.sandbox);
    const data = await postJson(`${base}/pg/v4/payment/request.json`, {
      merchant_id: config.merchant,
      amount: input.order.total, // toman
      currency: "IRT",
      description,
      callback_url: callbackUrl,
      metadata: {
        order_id: input.order.number,
        ...(input.order.phone ? { mobile: input.order.phone } : {}),
        ...(input.order.email ? { email: input.order.email } : {}),
      },
    });

    const body = data.data as { code?: number; authority?: string } | undefined;
    if (!body?.authority || body.code !== 100) throw new PaymentError("gateway_rejected");
    return { redirectUrl: `${base}/pg/StartPay/${body.authority}`, ref: body.authority };
  }

  // Zibal works in rial, so toman amounts are multiplied by ten here.
  const data = await postJson("https://gateway.zibal.ir/v1/request", {
    merchant: config.merchant,
    amount: input.order.total * 10,
    callbackUrl,
    orderId: input.order.number,
    description,
    ...(input.order.phone ? { mobile: input.order.phone } : {}),
  });

  if (data.result !== 100 || typeof data.trackId !== "number") {
    throw new PaymentError("gateway_rejected");
  }
  return {
    redirectUrl: `https://gateway.zibal.ir/start/${data.trackId}`,
    ref: String(data.trackId),
  };
}

export interface VerifyResult {
  paid: boolean;
  reference: string | null;
}

/** Confirms the money arrived. Always called on the return trip. */
export async function verifyPayment(
  config: GatewayConfig,
  order: Pick<Order, "number" | "total" | "gatewayRef">,
  query: URLSearchParams,
): Promise<VerifyResult> {
  if (config.id === "zarinpal") {
    const authority = query.get("Authority") ?? order.gatewayRef;
    const status = query.get("Status");
    if (!authority || (status && status !== "OK")) return { paid: false, reference: null };

    const base = zarinpalBase(config.sandbox);
    const data = await postJson(`${base}/pg/v4/payment/verify.json`, {
      merchant_id: config.merchant,
      amount: order.total,
      currency: "IRT",
      authority,
    });
    const body = data.data as { code?: number; ref_id?: number } | undefined;
    // 100 is a fresh capture, 101 means this authority was already verified.
    if (body?.code !== 100 && body?.code !== 101) return { paid: false, reference: null };
    return { paid: true, reference: body.ref_id ? String(body.ref_id) : authority };
  }

  const trackId = query.get("trackId") ?? order.gatewayRef;
  if (!trackId) return { paid: false, reference: null };
  if (query.get("success") === "0") return { paid: false, reference: null };

  const data = await postJson("https://gateway.zibal.ir/v1/verify", {
    merchant: config.merchant,
    trackId: Number(trackId),
  });
  // 100 paid, 201 already verified, 202 previously unsuccessful.
  if (data.result !== 100 && data.result !== 201) return { paid: false, reference: null };
  return {
    paid: true,
    reference: typeof data.refNumber === "number" ? String(data.refNumber) : String(trackId),
  };
}

/**
 * Opens a session for an order row and remembers the gateway reference, so the
 * callback can find the order from the bank's query string alone.
 */
export async function openPayment(order: Order, locale: "fa" | "en", origin: string) {
  const config = gatewayConfig();
  if (!config) throw new PaymentError("gateway_not_configured");
  if (order.status !== "PENDING") throw new PaymentError("order_not_payable");

  const started = await startPayment(config, { order, locale, origin });
  await prisma.order.update({
    where: { id: order.id },
    data: { gateway: config.id, gatewayRef: started.ref },
  });
  return started;
}

import type { Coupon } from "@prisma/client";

/** Discount codes are stored and compared in upper case. */
export function normalizeCouponCode(value: string) {
  return value.trim().toUpperCase();
}

export type CouponFailure = "coupon_invalid" | "coupon_expired" | "coupon_used" | "coupon_min";

export type CouponCheck =
  | { ok: true; coupon: Coupon; discount: number }
  | { ok: false; reason: CouponFailure };

/** Discount in toman, never more than the subtotal itself. */
export function couponDiscount(coupon: Pick<Coupon, "kind" | "value">, subtotal: number) {
  if (subtotal <= 0) return 0;
  const raw = coupon.kind === "PERCENT" ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
  return Math.max(0, Math.min(raw, subtotal));
}

export function checkCoupon(coupon: Coupon | null, subtotal: number, now = new Date()): CouponCheck {
  if (!coupon || !coupon.active) return { ok: false, reason: "coupon_invalid" };
  if (coupon.expiresAt && coupon.expiresAt.getTime() <= now.getTime()) {
    return { ok: false, reason: "coupon_expired" };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, reason: "coupon_used" };
  }
  if (subtotal < coupon.minSubtotal) return { ok: false, reason: "coupon_min" };
  return { ok: true, coupon, discount: couponDiscount(coupon, subtotal) };
}

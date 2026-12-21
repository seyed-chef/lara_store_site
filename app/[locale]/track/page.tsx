import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrackView } from "@/components/track-view";
import { accountCopy } from "@/lib/account-copy";
import { getChrome } from "@/lib/chrome";
import { isLocale } from "@/lib/i18n";

export const dynamic = "force-static";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "پیگیری سفارش" : "Track order",
    description: fa
      ? "وضعیت سفارش لارا را با شمارهٔ سفارش و شمارهٔ موبایل ببینید."
      : "Check a Lara order with its order number and mobile number.",
  };
}

export default async function TrackPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  return <TrackView copy={getChrome(raw).track} account={accountCopy[raw].account} />;
}

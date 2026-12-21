import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WishlistView } from "@/components/wishlist-view";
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
    title: fa ? "علاقه‌مندی‌ها" : "Wishlist",
    description: fa ? "محصول‌هایی که در لارا ذخیره کرده‌اید." : "Products you saved at Lara.",
    robots: { index: false },
  };
}

export default async function WishlistPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  return <WishlistView />;
}

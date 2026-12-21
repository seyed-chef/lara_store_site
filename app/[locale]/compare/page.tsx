import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompareView } from "@/components/compare-view";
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
    title: fa ? "مقایسهٔ محصولات" : "Compare products",
    description: fa
      ? "مشخصات و قیمت محصول‌های لارا را کنار هم ببینید."
      : "See Lara product specs and prices side by side.",
    robots: { index: false },
  };
}

export default async function ComparePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  return <CompareView />;
}

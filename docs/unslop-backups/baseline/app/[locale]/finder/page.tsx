import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GearFinder } from "@/components/gear-finder";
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
    title: fa ? "انتخاب هوشمند" : "Smart pick",
    description: fa
      ? "با سه سؤال، محصول مناسب خود را از میان محصول‌های لارا پیدا کنید."
      : "Answer three questions and find the right product from Lara's selection.",
  };
}

export default async function FinderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  return <GearFinder />;
}

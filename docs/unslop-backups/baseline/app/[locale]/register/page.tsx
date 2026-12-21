import { notFound, redirect } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** /register is a common guess; send it to the sign-up tab of the login page. */
export default async function RegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const { next } = await searchParams;
  const query = new URLSearchParams({ mode: "register" });
  if (next) query.set("next", next);
  redirect(`${href(raw, "/login")}?${query.toString()}`);
}

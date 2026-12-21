import { prisma } from "@/lib/db";
import { DEFAULT_SITE, normalizeSite, type SiteContent } from "@/lib/site-content";

const KEY = "site";
const CACHE_TTL = 5_000;

let cache: { value: SiteContent; at: number } | null = null;

/** Site copy and layout, read on every request but cached for a few seconds. */
export async function getSite(): Promise<SiteContent> {
  if (cache && Date.now() - cache.at < CACHE_TTL) return cache.value;

  let value = DEFAULT_SITE;
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    if (row) value = normalizeSite(JSON.parse(row.value));
  } catch {
    // A missing table or a broken row must not stop the storefront.
    value = DEFAULT_SITE;
  }

  cache = { value, at: Date.now() };
  return value;
}

export async function saveSite(patch: unknown): Promise<SiteContent> {
  const current = await getSite();
  const next = normalizeSite({ ...current, ...(patch as Record<string, unknown>) });
  await prisma.setting.upsert({
    where: { key: KEY },
    update: { value: JSON.stringify(next) },
    create: { key: KEY, value: JSON.stringify(next) },
  });
  cache = { value: next, at: Date.now() };
  return next;
}

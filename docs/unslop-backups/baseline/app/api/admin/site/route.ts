import { revalidatePath } from "next/cache";
import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { getSite, saveSite } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  return json({ site: await getSite() });
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const body = await readJson(request);
  if (!body) return fail(422, "invalid_input", "Please check the highlighted field.");

  const site = await saveSite(body);
  revalidatePath("/", "layout");
  return json({ site });
}

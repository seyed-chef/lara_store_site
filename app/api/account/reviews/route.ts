import { fail, json } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { listProducts } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Reviews written by the signed-in buyer, with product names for the account page. */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail(401, "unauthorized", "Sign in to see your reviews.");

  const locale = new URL(request.url).searchParams.get("locale") === "en" ? "en" : "fa";

  const [reviews, products] = await Promise.all([
    prisma.review.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        productSlug: true,
        rating: true,
        title: true,
        body: true,
        status: true,
        verified: true,
        createdAt: true,
      },
    }),
    listProducts(locale),
  ]);

  const names = new Map(products.map((product) => [product.slug, product.name]));

  return json({
    reviews: reviews.map((review) => ({
      ...review,
      productName: names.get(review.productSlug) ?? review.productSlug,
    })),
  });
}

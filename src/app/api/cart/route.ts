import { getProducts, isPurchasable } from "@/lib/catalog";

/** Re-prices cart lines from the live catalog. Client prices are never trusted. */
export async function POST(req: Request) {
  const { lines } = (await req.json().catch(() => ({ lines: [] }))) as { lines: { variantId: string; qty: number }[] };
  const products = await getProducts();
  const out = [];
  for (const l of (lines ?? []).slice(0, 50)) {
    const p = products.find((x) => x.variants.some((v) => v.id === l.variantId));
    const v = p?.variants.find((x) => x.id === l.variantId);
    if (!p || !v) {
      out.push({ variantId: l.variantId, missing: true });
      continue;
    }
    out.push({
      variantId: v.id,
      name: p.name,
      slug: p.slug,
      sku: v.sku,
      content: v.content,
      packCount: v.packCount,
      price: v.price,
      purchasable: await isPurchasable(v),
      isTestData: Boolean(p.isTestData),
    });
  }
  return Response.json({ lines: out }, { headers: { "Cache-Control": "no-store" } });
}

import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import type { Lot, Product, Variant } from "./types";
import { fixtureLots, fixtureProducts } from "./fixture";
import { wooConfigured, wooProducts } from "./woocommerce";

export const usingTestData = () => !wooConfigured();

export const getProducts = cache(async (): Promise<Product[]> => {
  if (!wooConfigured()) return fixtureProducts();
  return wooProducts();
});

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

/**
 * Lot registry. Until the lot/report admin exists, lots are maintained by the
 * quality reviewer in data/lots.json (same shape as the Lot type). With no
 * WooCommerce connection the staging fixture is used.
 */
export const getLots = cache(async (): Promise<Lot[]> => {
  if (!wooConfigured()) return fixtureLots();
  const file = path.join(process.cwd(), "data", "lots.json");
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf8")) as Lot[];
});

/** Normalize case and harmless spacing/dashes on input; display uses the printed code. */
export const normLot = (s: string) => s.toUpperCase().replace(/[\s\-_.]/g, "");

export async function getLot(publicIdOrAlias: string): Promise<Lot | null> {
  const q = normLot(decodeURIComponent(publicIdOrAlias));
  return (await getLots()).find((l) => normLot(l.publicId) === q || l.aliases.some((a) => normLot(a) === q)) ?? null;
}

export async function lotsForSku(sku: string): Promise<Lot[]> {
  return (await getLots()).filter((l) => l.sku === sku).sort((a, b) => b.receivedDate.localeCompare(a.receivedDate));
}

export const releasedLots = (lots: Lot[]) => lots.filter((l) => l.status === "released");

/** A variant is purchasable only when in stock AND at least one released lot can supply it. */
export async function isPurchasable(v: Variant): Promise<boolean> {
  return v.inStock && releasedLots(await lotsForSku(v.sku)).length > 0;
}

export type LookupResult =
  | { kind: "exact"; lot: Lot }
  | { kind: "list"; lots: Lot[]; products: Product[]; query: string }
  | { kind: "none"; query: string };

/** /coa lookup: exact lot match first, then report number, then compound name / alias / SKU. */
export async function lookup(raw: string): Promise<LookupResult> {
  const query = raw.trim().slice(0, 80);
  if (!query) return { kind: "none", query };
  const exact = await getLot(query);
  if (exact) return { kind: "exact", lot: exact };
  const lots = await getLots();
  const q = normLot(query);
  const byReport = lots.filter((l) => l.report && normLot(l.report.reportId) === q);
  if (byReport.length === 1) return { kind: "exact", lot: byReport[0] };
  const products = (await getProducts()).filter(
    (p) =>
      normLot(p.name).includes(q) ||
      p.aliases.some((a) => normLot(a).includes(q)) ||
      p.variants.some((v) => normLot(v.sku) === q),
  );
  const slugs = new Set(products.map((p) => p.slug));
  const list = [...byReport, ...lots.filter((l) => slugs.has(l.productSlug) && !byReport.includes(l))];
  if (list.length || products.length) return { kind: "list", lots: list, products, query };
  return { kind: "none", query };
}

export function priceRange(p: Product): { from: number | null; uniform: boolean } {
  const prices = p.variants.filter((v) => v.inStock && v.price != null).map((v) => v.price!) ;
  if (!prices.length) return { from: null, uniform: true };
  return { from: Math.min(...prices), uniform: new Set(prices).size === 1 };
}

export const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

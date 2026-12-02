import "server-only";
import type { Category, Product, Variant } from "./types";
import { resolveVialImage } from "./vialImageFs";

/**
 * WooCommerce REST v3 source of truth for products, vial sizes, prices and
 * inventory. Responses are cached under the "woo" tag; a WooCommerce webhook
 * hits /api/revalidate to refresh immediately when a price changes, and the
 * time-based revalidate is a backstop. No code change or redeploy needed.
 */
export const WOO_TAG = "woo";
const REVALIDATE_SECONDS = Number(process.env.WC_REVALIDATE_SECONDS ?? 300);

export function wooConfigured(): boolean {
  return Boolean(process.env.WC_STORE_URL && process.env.WC_CONSUMER_KEY && process.env.WC_CONSUMER_SECRET);
}

type WcMeta = { key: string; value: unknown };
type WcAttr = { name: string; option?: string; options?: string[]; variation?: boolean };
type WcProduct = {
  id: number;
  slug: string;
  name: string;
  type: string;
  status: string;
  sku: string;
  price: string;
  stock_status: string;
  stock_quantity: number | null;
  short_description: string;
  description: string;
  categories: { slug: string; name: string }[];
  attributes: WcAttr[];
  meta_data: WcMeta[];
};
type WcVariation = {
  id: number;
  sku: string;
  price: string;
  status: string;
  stock_status: string;
  stock_quantity: number | null;
  attributes: WcAttr[];
  meta_data: WcMeta[];
};

async function wc<T>(pathAndQuery: string): Promise<T> {
  const base = process.env.WC_STORE_URL!.replace(/\/$/, "");
  const auth = Buffer.from(`${process.env.WC_CONSUMER_KEY}:${process.env.WC_CONSUMER_SECRET}`).toString("base64");
  const res = await fetch(`${base}/wp-json/wc/v3/${pathAndQuery}`, {
    headers: { Authorization: `Basic ${auth}` },
    next: { revalidate: REVALIDATE_SECONDS, tags: [WOO_TAG] },
  });
  if (!res.ok) throw new Error(`WooCommerce ${pathAndQuery} → ${res.status}`);
  return res.json() as Promise<T>;
}

const meta = (m: WcMeta[], k: string) => m.find((x) => x.key === k)?.value;

/** Attribute that carries the vial size. Store owner can name it "Size" or "Content per vial". */
const SIZE_ATTR = /^(size|content per vial|vial size|pa_size)$/i;

function category(p: WcProduct): Category {
  const slugs = p.categories.map((c) => c.slug);
  if (slugs.includes("blends")) return "blend";
  if (slugs.includes("non-peptide")) return "non-peptide";
  if (slugs.includes("reagents")) return "reagent";
  return "peptide";
}

function plain(html: string): string[] {
  return html
    .replace(/<\/(p|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function toVariant(p: WcProduct, aliases: string[], v: WcVariation | null): Variant {
  const attrs = v ? v.attributes : p.attributes;
  const sizeAttr = attrs.find((a) => SIZE_ATTR.test(a.name));
  const content = sizeAttr?.option ?? sizeAttr?.options?.[0] ?? String(meta(p.meta_data, "cbl_content_per_vial") ?? "");
  const src = v ?? p;
  const explicit = (meta(src.meta_data, "cbl_vial_image") as string | undefined) ?? null;
  return {
    id: String(src.id),
    sku: src.sku,
    content,
    packCount: Number(meta(src.meta_data, "cbl_pack_count") ?? 1),
    containerCapacity: (meta(src.meta_data, "cbl_container_capacity") as string | undefined) ?? undefined,
    price: src.price === "" ? null : Number(src.price),
    inStock: src.stock_status === "instock",
    stockQuantity: src.stock_quantity,
    image: resolveVialImage(p.name, content, aliases, explicit),
  };
}

async function mapProduct(p: WcProduct): Promise<Product> {
  const aliases = String(meta(p.meta_data, "cbl_aliases") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  let variants: Variant[];
  if (p.type === "variable") {
    const vs = await wc<WcVariation[]>(`products/${p.id}/variations?per_page=100&status=publish`);
    variants = vs.map((v) => toVariant(p, aliases, v));
  } else {
    variants = [toVariant(p, aliases, null)];
  }
  variants.sort((a, b) => parseFloat(a.content) - parseFloat(b.content));
  const specsRaw = meta(p.meta_data, "cbl_specs");
  const components = meta(p.meta_data, "cbl_components");
  return {
    id: String(p.id),
    slug: p.slug,
    name: p.name.split("|")[0].trim(),
    descriptor: String(meta(p.meta_data, "cbl_descriptor") ?? (category(p) === "blend" ? "Research blend" : "Research compound")),
    aliases,
    category: category(p),
    components: Array.isArray(components) ? (components as Product["components"]) : undefined,
    specification: plain(p.short_description || p.description),
    specs: Array.isArray(specsRaw) ? (specsRaw as Product["specs"]) : [],
    variants,
  };
}

export async function wooProducts(): Promise<Product[]> {
  const out: WcProduct[] = [];
  for (let page = 1; page < 20; page++) {
    const batch = await wc<WcProduct[]>(`products?status=publish&per_page=100&page=${page}`);
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return Promise.all(out.map(mapProduct));
}

import Link from "next/link";
import type { Product } from "@/lib/types";
import { lotsForSku, priceRange, releasedLots, usd } from "@/lib/catalog";
import VialImage from "./VialImage";

/**
 * Catalog card: label-inspired white field with curved teal edge and fine
 * orange trim. Exact name, content per vial, pack count, price/“From” price,
 * and document access. A dated result is shown only when exactly one released
 * lot can ship for the only pack; otherwise “View available lots”.
 */
export default async function ProductCard({ product }: { product: Product }) {
  const first = product.variants.find((v) => v.inStock) ?? product.variants[0];
  const { from, uniform } = priceRange(product);
  const contents = product.variants.map((v) => v.content).join(" · ");
  let docLine: React.ReactNode = <Link href={`/coa?q=${encodeURIComponent(product.name)}`}>View available lots</Link>;
  if (product.variants.length === 1) {
    const rel = releasedLots(await lotsForSku(product.variants[0].sku));
    if (rel.length === 1 && rel[0].report) {
      docLine = (
        <Link href={`/coa/${encodeURIComponent(rel[0].publicId)}`}>
          Report for lot <span className="mono">{rel[0].publicId}</span> · {rel[0].report.reportDate}
        </Link>
      );
    }
  }
  return (
    <article className="card">
      <div className="card-media">{first && <VialImage image={first.image} name={product.name} content={first.content} />}</div>
      <div className="card-body">
        <h3 className="card-title">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="card-meta">
          <span>{contents} per vial</span>
          <span> · {first?.packCount ?? 1} vial</span>
        </p>
        <p className="card-price">
          {from == null ? "Price on request" : uniform ? usd(from) : <>From {usd(from)}</>}
          {product.isTestData && <span className="test-pill">Test price</span>}
        </p>
        <p className="card-docs">{docLine}</p>
        <Link href={`/product/${product.slug}`} className="card-cta">
          View specifications
        </Link>
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import VialImage from "@/components/VialImage";
import AddToCart from "@/components/AddToCart";
import { getProduct, isPurchasable, lotsForSku, releasedLots, usd } from "@/lib/catalog";
import { INTENDED_USE, ORIGIN_AND_TESTING_CLAIMS_APPROVED } from "@/lib/config";
import LotStatusBadge from "@/components/LotStatusBadge";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ variant?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} ${p.descriptor} — Specifications and Lot Reports`,
    alternates: { canonical: `/product/${p.slug}` },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { variant: variantSku }] = await Promise.all([params, searchParams]);
  const product = await getProduct(slug);
  if (!product) notFound();

  const v = product.variants.find((x) => x.sku === variantSku) ?? product.variants.find((x) => x.inStock) ?? product.variants[0];
  const lots = await lotsForSku(v.sku);
  const released = releasedLots(lots);
  const purchasable = await isPurchasable(v);
  const availability = !v.inStock ? "Out of stock" : released.length ? "Available" : "Awaiting lot release";

  return (
    <div className="container section product">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/shop">Catalog</Link> <span aria-hidden="true">/</span> <span>{product.name}</span>
      </nav>

      <div className="product-grid">
        {/* Mobile order: identity + pack + availability come first (CSS order), gallery after */}
        <div className="product-gallery">
          <VialImage image={v.image} name={product.name} content={v.content} size="large" />
        </div>

        <div className="product-buy">
          <h1 className="product-title">
            {product.name} <span className="descriptor">| {product.descriptor}</span>
          </h1>

          <fieldset className="pack-picker">
            <legend>Content per vial</legend>
            <div className="pack-options">
              {product.variants.map((x) => (
                <Link
                  key={x.sku}
                  href={`/product/${product.slug}?variant=${encodeURIComponent(x.sku)}`}
                  replace
                  scroll={false}
                  className={`pack-option${x.sku === v.sku ? " selected" : ""}`}
                  aria-current={x.sku === v.sku ? "true" : undefined}
                >
                  {x.content}
                  {!x.inStock && <span className="pack-note">Out of stock</span>}
                </Link>
              ))}
            </div>
          </fieldset>

          <dl className="buy-facts">
            <div><dt>Content per vial</dt><dd>{v.content}</dd></div>
            <div><dt>Pack count</dt><dd>{v.packCount} vial{v.packCount === 1 ? "" : "s"}</dd></div>
            {v.containerCapacity && <div><dt>Container capacity</dt><dd>{v.containerCapacity} vial</dd></div>}
            <div><dt>SKU</dt><dd className="mono">{v.sku}</dd></div>
            <div><dt>Availability</dt><dd>{availability}</dd></div>
            {ORIGIN_AND_TESTING_CLAIMS_APPROVED && <div><dt>Origin</dt><dd>Manufactured in the USA</dd></div>}
          </dl>

          <p className="buy-price">
            {v.price == null ? "Price on request" : usd(v.price)}
            {product.isTestData && <span className="test-pill">Test price</span>}
          </p>

          <div className="current-lots">
            {released.length === 0 && <p>No released lot for this pack yet.</p>}
            {released.map((l) => (
              <p key={l.publicId}>
                <Link href={`/coa/${encodeURIComponent(l.publicId)}`} className="lot-link">
                  View COA for lot <span className="mono lot-id">{l.publicId}</span>
                </Link>
              </p>
            ))}
            {released.length > 1 && <p className="note">Several lots can ship. The assigned lot is confirmed at fulfillment.</p>}
          </div>

          <AddToCart
            disabled={!purchasable}
            disabledReason={!v.inStock ? "Out of stock" : "Awaiting lot release"}
            line={{ productSlug: product.slug, variantId: v.id, sku: v.sku }}
          />
          <p className="eligibility">Orders are subject to buyer qualification. <Link href="/quote">Request a quote</Link></p>
          <p className="intended-use">{INTENDED_USE}</p>
        </div>
      </div>

      <nav className="anchors" aria-label="On this page">
        <a href="#specifications">Specifications</a>
        <a href="#lot-history">Lot history</a>
        <a href="#documents">Documents</a>
        <a href="#shipping">Shipping</a>
      </nav>

      <section id="specifications" className="product-section">
        <h2>Specifications</h2>
        {product.specification.map((t, i) => <p key={i}>{t}</p>)}
        {product.components && (
          <table className="data">
            <caption>Components (documented amount per component)</caption>
            <thead><tr><th scope="col">Component</th><th scope="col">Amount per vial</th></tr></thead>
            <tbody>{product.components.map((c) => <tr key={c.name}><td>{c.name}</td><td className="mono">{c.amount}</td></tr>)}</tbody>
          </table>
        )}
        {product.specs.length > 0 && (
          <dl className="spec-list">
            {product.specs.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
        )}
        {product.aliases.length > 0 && <p className="aliases">Also listed as: {product.aliases.join(", ")}</p>}
      </section>

      <section id="lot-history" className="product-section">
        <h2>Lot history · {v.content}</h2>
        {lots.length === 0 ? <p>No lots recorded for this pack yet.</p> : (
          <table className="data">
            <thead><tr><th scope="col">Lot</th><th scope="col">Received</th><th scope="col">Status</th><th scope="col">Report</th></tr></thead>
            <tbody>
              {lots.map((l) => (
                <tr key={l.publicId}>
                  <td><Link href={`/coa/${encodeURIComponent(l.publicId)}`} className="mono">{l.publicId}</Link></td>
                  <td>{l.receivedDate}</td>
                  <td><LotStatusBadge status={l.status} hasReport={Boolean(l.report)} /></td>
                  <td>{l.report ? `${l.report.reportId} · ${l.report.reportDate}` : "Pending"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section id="documents" className="product-section">
        <h2>Documents</h2>
        <ul>
          <li>Batch certificates of analysis: open from the lot table above. Each report applies only to its own lot and pack.</li>
          <li>Safety data sheet: <Link href={`/support?topic=documentation&sku=${encodeURIComponent(v.sku)}`}>request the SDS</Link>.</li>
        </ul>
      </section>

      <section id="shipping" className="product-section">
        <h2>Shipping</h2>
        <p>See <Link href="/policies/shipping">shipping</Link> and <Link href="/policies/returns">returns and damaged items</Link>.</p>
        <p><Link href={`/support?topic=order&sku=${encodeURIComponent(v.sku)}`}>Ask about this pack</Link></p>
      </section>
    </div>
  );
}

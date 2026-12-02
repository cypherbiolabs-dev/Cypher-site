import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import LotStatusBadge from "@/components/LotStatusBadge";
import { getLot, getProduct } from "@/lib/catalog";
import { INTENDED_USE } from "@/lib/config";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lot: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lot = await getLot((await params).lot);
  if (!lot) return { title: "Lot not found" };
  const p = await getProduct(lot.productSlug);
  const v = p?.variants.find((x) => x.sku === lot.sku);
  return { title: `${lot.publicId} — ${p?.name ?? ""}${v ? `, ${v.content}` : ""}` };
}

export default async function LotRecord({ params }: Props) {
  const raw = decodeURIComponent((await params).lot);
  const lot = await getLot(raw);
  if (!lot) notFound();
  // Old label codes keep resolving, but canonicalize to the current public ID.
  if (lot.publicId !== raw) redirect(`/coa/${encodeURIComponent(lot.publicId)}`);

  const product = await getProduct(lot.productSlug);
  const variant = product?.variants.find((v) => v.sku === lot.sku);
  const r = lot.report;

  return (
    <div className="container section lot-record">
      {lot.isTestData && <p className="test-banner">Staging test record — values are placeholders, not analytical results.</p>}
      <p className="eyebrow">Lot record</p>
      <h1 className="mono lot-id lot-id-xl">{lot.publicId}</h1>
      <p className="lot-sub">
        {product ? <Link href={`/product/${product.slug}?variant=${encodeURIComponent(lot.sku)}`}>{product.name}</Link> : lot.productSlug}
        {variant && <> · {variant.content} per vial · {variant.packCount} vial</>} · SKU <span className="mono">{lot.sku}</span>
      </p>
      <p><LotStatusBadge status={lot.status} hasReport={Boolean(r)} /></p>

      {lot.status === "quarantined" && (
        <p className="alert">This lot has been removed from sale. If you hold a vial from it, <Link href={`/support?topic=documentation&lot=${encodeURIComponent(lot.publicId)}`}>contact support</Link>.</p>
      )}

      <section aria-labelledby="report-h" className="product-section">
        <h2 id="report-h">Analytical report</h2>
        {!r ? (
          <p>The report for this lot is pending review. No results are published until the quality reviewer has matched the report to this lot.</p>
        ) : (
          <>
            <dl className="buy-facts">
              <div><dt>Issuer</dt><dd>{r.issuer}</dd></div>
              <div><dt>Report</dt><dd className="mono">{r.reportId}</dd></div>
              <div><dt>Report date</dt><dd>{r.reportDate}</dd></div>
              <div><dt>Revision</dt><dd>{r.revision}</dd></div>
            </dl>
            {r.correctionNote && <p className="alert">Correction: {r.correctionNote}</p>}
            <table className="data">
              <caption>Results as reported for the sample from this lot</caption>
              <thead>
                <tr><th scope="col">Test</th><th scope="col">Analyte</th><th scope="col">Method</th><th scope="col">Specification</th><th scope="col">Result</th></tr>
              </thead>
              <tbody>
                {r.assays.map((a, i) => (
                  <tr key={i}>
                    <td>{a.name}</td>
                    <td>{a.analyte}</td>
                    <td>{a.method}</td>
                    <td className="mono">{a.specLimit ?? "—"}</td>
                    <td className="mono">{a.qualifier ? `${a.qualifier} ` : ""}{a.result}{a.units ? ` ${a.units}` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="doc-actions">
              {r.pdfPath && <a className="btn btn-primary" href={r.pdfPath}>Download report</a>}
              {r.verifyUrl && <a className="btn btn-ghost-dark" href={r.verifyUrl} rel="noopener" target="_blank">Verify with issuing lab</a>}
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="hist-h" className="product-section">
        <h2 id="hist-h">Status history</h2>
        <ol className="history">
          {lot.history.map((h, i) => (
            <li key={i}><time>{h.date}</time> · <LotStatusBadge status={h.status} hasReport /> {h.note}</li>
          ))}
        </ol>
      </section>

      <p><Link href={`/support?topic=documentation&lot=${encodeURIComponent(lot.publicId)}`}>Question about this record?</Link></p>
      <p className="intended-use">{INTENDED_USE}</p>
    </div>
  );
}

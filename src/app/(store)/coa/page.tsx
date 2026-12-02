import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LotLookup from "@/components/LotLookup";
import LotStatusBadge from "@/components/LotStatusBadge";
import { lookup } from "@/lib/catalog";

export const metadata: Metadata = { title: "Verify a lot" };
export const dynamic = "force-dynamic";

export default async function CoaLookup({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const result = q ? await lookup(q) : null;
  if (result?.kind === "exact") redirect(`/coa/${encodeURIComponent(result.lot.publicId)}`);

  return (
    <>
      <LotLookup defaultValue={q} headingLevel={1} />
      <div className="container section">
        {result?.kind === "list" && (
          <section aria-labelledby="results-h">
            <h2 id="results-h">Records for “{result.query}”</h2>
            <p>Select the product and pack that match your vial.</p>
            {result.lots.length ? (
              <table className="data">
                <thead><tr><th scope="col">Lot</th><th scope="col">Product</th><th scope="col">SKU</th><th scope="col">Status</th></tr></thead>
                <tbody>
                  {result.lots.map((l) => {
                    const p = result.products.find((x) => x.slug === l.productSlug);
                    const v = p?.variants.find((x) => x.sku === l.sku);
                    return (
                      <tr key={l.publicId}>
                        <td><Link className="mono" href={`/coa/${encodeURIComponent(l.publicId)}`}>{l.publicId}</Link></td>
                        <td>{p?.name ?? l.productSlug}{v ? `, ${v.content} per vial` : ""}</td>
                        <td className="mono">{l.sku}</td>
                        <td><LotStatusBadge status={l.status} hasReport={Boolean(l.report)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p>No lots are recorded yet for the matching products.</p>
            )}
          </section>
        )}
        {result?.kind === "none" && (
          <section aria-labelledby="none-h" className="empty">
            <h2 id="none-h">We couldn’t find “{result.query}”</h2>
            <p>Check the code after “LOT” on the label. Letters and numbers matter; spaces and dashes don’t.</p>
            <p>
              Still not found? <Link href={`/support?topic=documentation&lot=${encodeURIComponent(result.query)}`}>Send us the code</Link> and
              we’ll locate the record.
            </p>
          </section>
        )}
      </div>
    </>
  );
}

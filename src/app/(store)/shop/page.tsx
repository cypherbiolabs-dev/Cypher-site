import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts, isPurchasable, lotsForSku, normLot } from "@/lib/catalog";
import type { Category, Product } from "@/lib/types";

export const metadata: Metadata = { title: "Catalog" };
export const dynamic = "force-dynamic";

const GROUPS: { key: Category; label: string }[] = [
  { key: "peptide", label: "Single peptides" },
  { key: "blend", label: "Blends" },
  { key: "non-peptide", label: "Non-peptide compounds" },
  { key: "reagent", label: "Other reagents" },
];

type SP = { q?: string; pack?: string; avail?: string; docs?: string };

async function matches(p: Product, sp: SP): Promise<boolean> {
  if (sp.q) {
    const q = normLot(sp.q);
    const hay = [p.name, ...p.aliases, ...(p.components?.map((c) => c.name) ?? []), ...p.variants.map((v) => v.sku)].map(normLot);
    if (!hay.some((h) => h.includes(q))) return false;
  }
  if (sp.pack && !p.variants.some((v) => normLot(v.content) === normLot(sp.pack!))) return false;
  if (sp.avail === "in" && !(await Promise.all(p.variants.map(isPurchasable))).some(Boolean)) return false;
  if (sp.docs === "report") {
    const lots = (await Promise.all(p.variants.map((v) => lotsForSku(v.sku)))).flat();
    if (!lots.some((l) => l.report)) return false;
  }
  return true;
}

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const all = await getProducts();
  const shown: Product[] = [];
  for (const p of all) if (await matches(p, sp)) shown.push(p);
  const packs = [...new Set(all.flatMap((p) => p.variants.map((v) => v.content)))].sort((a, b) => parseFloat(a) - parseFloat(b));
  const filtered = Boolean(sp.q || sp.pack || sp.avail || sp.docs);

  return (
    <div className="container section">
      <h1>Catalog</h1>
      {/* GET form: filters live in the URL, so browser Back restores them. */}
      <form className="filters" method="get" role="search" aria-label="Filter catalog">
        <div className="field grow">
          <label htmlFor="q">Search by name, alias or SKU</label>
          <input id="q" name="q" defaultValue={sp.q} type="search" />
        </div>
        <div className="field">
          <label htmlFor="pack">Content per vial</label>
          <select id="pack" name="pack" defaultValue={sp.pack ?? ""}>
            <option value="">Any</option>
            {packs.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="avail">Availability</label>
          <select id="avail" name="avail" defaultValue={sp.avail ?? ""}>
            <option value="">Any</option>
            <option value="in">Available to order</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="docs">Documents</label>
          <select id="docs" name="docs" defaultValue={sp.docs ?? ""}>
            <option value="">Any</option>
            <option value="report">Report published</option>
          </select>
        </div>
        <button className="btn btn-primary" type="submit">Apply</button>
        {filtered && <Link href="/shop" className="btn btn-ghost-dark">Clear filters</Link>}
      </form>

      <p className="result-count" role="status">{shown.length} {shown.length === 1 ? "compound" : "compounds"}</p>

      {shown.length === 0 ? (
        <div className="empty">
          <p>No compounds match these filters.</p>
          <p>
            <Link href="/shop">Clear filters</Link> or <Link href="/support?topic=procurement">ask our team</Link> about a compound.
          </p>
        </div>
      ) : (
        GROUPS.map((g) => {
          const items = shown.filter((p) => p.category === g.key);
          if (!items.length) return null;
          return (
            <section key={g.key} aria-labelledby={`g-${g.key}`} className="group">
              <h2 id={`g-${g.key}`}>{g.label}</h2>
              <div className="card-grid">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

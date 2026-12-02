import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import Hero from "@/components/Hero";
import Logo from "@/components/Logo";
import LotLookup from "@/components/LotLookup";
import ProductCard from "@/components/ProductCard";
import { getProducts, isPurchasable } from "@/lib/catalog";
import { ORIGIN_AND_TESTING_CLAIMS_APPROVED } from "@/lib/config";

export const dynamic = "force-dynamic";

function heroAsset(names: string[]): string | null {
  for (const n of names) if (fs.existsSync(path.join(process.cwd(), "public", "hero", n))) return `/hero/${n}`;
  return null;
}

export default async function Home() {
  const products = await getProducts();
  // Catalog preview: 3–4 released, purchasable items from live stock.
  const released = [];
  for (const p of products) {
    if (released.length >= 4) break;
    if ((await Promise.all(p.variants.map(isPurchasable))).some(Boolean)) released.push(p);
  }

  return (
    <>
      <Hero
        posterSrc={heroAsset(["lab-poster.webp", "lab-poster.jpg", "lab-poster.png"])}
        videoSrc={heroAsset(["lab-loop.mp4", "lab-loop.webm"])}
        emblem={<Logo />}
        trustLine={
          ORIGIN_AND_TESTING_CLAIMS_APPROVED
            ? "Manufactured in the USA. Each lot is tested and documented with a certificate of analysis (COA)."
            : null
        }
      />

      <LotLookup />

      <section className="section" aria-labelledby="preview-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="preview-heading">Catalog</h2>
            <Link href="/shop">See full catalog</Link>
          </div>
          {released.length ? (
            <div className="card-grid">
              {released.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="empty">Released items will appear here once a lot passes review.</p>
          )}
        </div>
      </section>

      <section className="section section-quiet" aria-labelledby="quality-heading">
        <div className="container quality-grid">
          <div>
            <h2 id="quality-heading">How we document quality</h2>
            <p>
              Every lot is held on receipt. A quality reviewer matches the laboratory report’s sample identity, lot, date and issuer to the
              product record before the lot can be released for sale.
            </p>
          </div>
          <ul className="quality-points">
            <li><strong>Who reviews.</strong> Cypher’s quality reviewer checks each report against the lot and SKU.</li>
            <li><strong>What methods measure.</strong> Each result names its analyte and method, and is kept separate from the specification limit.</li>
            <li><strong>Corrections.</strong> Revised reports are published with a dated correction note; prior versions stay on the record.</li>
          </ul>
          <p className="quality-links">
            <Link href="/quality">Read the quality policy</Link>
            <Link href="/coa">Open a published record</Link>
          </p>
        </div>
      </section>
    </>
  );
}

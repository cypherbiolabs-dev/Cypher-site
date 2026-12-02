/**
 * Lot lookup on an ice-white field. Plain GET form → works without JS,
 * submits on Enter or the "Find report" button.
 */
export default function LotLookup({ defaultValue = "", headingLevel = 2 }: { defaultValue?: string; headingLevel?: 1 | 2 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="lookup" aria-labelledby="lookup-heading">
      <div className="container lookup-inner">
        <div className="lookup-copy">
          <H id="lookup-heading">Verify a lot</H>
          <p>Enter the lot number printed on your vial to open its analytical report. No account needed.</p>
        </div>
        <form action="/coa" method="get" className="lookup-form" role="search">
          <label htmlFor="lot-q">Lot number on vial</label>
          <div className="lookup-row">
            <input id="lot-q" name="q" defaultValue={defaultValue} autoComplete="off" autoCapitalize="characters" spellCheck={false} className="mono" placeholder="e.g. CBL-TEST-26K07" />
            <button type="submit" className="btn btn-primary">Find report</button>
          </div>
          <LabelLocator />
        </form>
      </div>
    </section>
  );
}

/** Illustrative crop showing where the lot field sits on the label (no product claims). */
function LabelLocator() {
  return (
    <figure className="label-locator">
      <svg viewBox="0 0 320 90" role="img" aria-labelledby="locator-title">
        <title id="locator-title">Diagram: the lot number is printed in the lower right of the vial label, after “LOT”.</title>
        <rect x="1" y="1" width="318" height="88" rx="10" fill="#fff" stroke="#08284D" strokeOpacity=".25" />
        <path d="M1 70 Q 60 40 140 89 L1 89 Z" fill="#00A6AA" />
        <path d="M1 66 Q 60 36 144 89" stroke="#FF681F" strokeWidth="2" fill="none" />
        <rect x="20" y="14" width="150" height="14" rx="3" fill="#08284D" />
        <rect x="20" y="34" width="90" height="9" rx="3" fill="#08284D" opacity=".5" />
        <rect x="186" y="56" width="120" height="24" rx="4" fill="none" stroke="#FF681F" strokeWidth="2" strokeDasharray="4 3" />
        <text x="194" y="73" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="#08284D">LOT CBL-XXXXX</text>
      </svg>
      <figcaption>Find the lot number after “LOT” on the label.</figcaption>
    </figure>
  );
}

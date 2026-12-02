/**
 * Appendix A: exact vial artwork per product-and-size combination.
 *
 * Source: "Vial Images.zip" → extract its `Vial Images/` folder into
 * `private/vial-images/` (NOT `public/`). Files are served only through the
 * gated /api/vial-image route, and only in staging until public artwork is
 * approved against the sitewide editorial rule (every supplied label carries
 * wording that conflicts with it).
 *
 * If a variation has no mapping, or its mapped file is missing on disk, the
 * variation is flagged for review and its image is left unassigned.
 */
export type VialImageEntry = { label: string; content: string; file: string };

export const VIAL_IMAGE_MAP: VialImageEntry[] = [
  { label: "5-AMINO-1-MQ", content: "50 mg", file: "5-AMINO-1-MQ-50MG.jpg" },
  { label: "ACETIC ACID", content: "3 mL", file: "ACETIC-ACID-3ML.jpg" },
  { label: "ACETIC ACID", content: "10 mL", file: "ACETIC-ACID-10ML.jpg" },
  { label: "AHK-Cu", content: "50 mg", file: "AHK-Cu-50MG.jpg" },
  { label: "AHK-Cu", content: "100 mg", file: "AHK-Cu-100MG.jpg" },
  { label: "AOD-9604", content: "5 mg", file: "AOD-9604-5MG.jpg" },
  { label: "AOD-9604", content: "10 mg", file: "AOD-9604-10MG.jpg" },
  { label: "ARA-290", content: "20 mg", file: "ARA-290-20MG.jpg" },
  { label: "BPC-157", content: "10 mg", file: "BPC-157-10MG.jpg" },
  { label: "BPC/KPV BLEND", content: "20 mg", file: "BPC-KPV-BLEND-20MG.jpg" },
  { label: "Cagrilintide", content: "10 mg", file: "Cagrilintide-10MG.jpg" },
  { label: "CJC/Ipa Blend", content: "10 mg", file: "CJC-Ipa-Blend-10MG.jpg" },
  { label: "DSIP", content: "10 mg", file: "DSIP-10MG.jpg" },
  { label: "ELORALINTIDE", content: "10 mg", file: "ELORALINTIDE-10MG.jpg" },
  { label: "Epitalon", content: "10 mg", file: "Epitalon-10MG.jpg" },
  { label: "GHK-Cu", content: "50 mg", file: "GHK-Cu-50MG.jpg" },
  { label: "GHK-Cu", content: "100 mg", file: "GHK-Cu-100MG.jpg" },
  { label: "GLOW BLEND", content: "70 mg", file: "c130fa3a-68ce-4224-b584-bdbfd9c6a58e.png" },
  { label: "GLP2-TR", content: "20 mg", file: "GLP2-TR-20MG.jpg" },
  { label: "GLP2-TR", content: "40 mg", file: "GLP2-TR-40MG.jpg" },
  { label: "GLP3-RT", content: "10 mg", file: "GLP3-RT-10MG.jpg" },
  { label: "GLP3-RT", content: "20 mg", file: "GLP3-RT-20MG.jpg" },
  { label: "GLP3-RT", content: "30 mg", file: "GLP3-RT-30MG.jpg" },
  { label: "GLUTATHIONE", content: "1500 mg", file: "GLUTATHIONE-1500MG.jpg" },
  { label: "IGF-1 LR3", content: "1 mg", file: "IGF-1-LR3-1MG.jpg" },
  { label: "KISSPEPTIN-10", content: "10 mg", file: "KISSPEPTIN-10-10MG.jpg" },
  { label: "KLOW BLEND", content: "80 mg", file: "KLOW-BLEND-80MG.jpg" },
  { label: "KPV", content: "10 mg", file: "KPV-10MG.jpg" },
  { label: "LL-37", content: "5 mg", file: "LL-37-5MG.jpg" },
  { label: "MELANOTAN I", content: "10 mg", file: "MELANOTAN-I-10MG.jpg" },
  { label: "MELANOTAN II", content: "10 mg", file: "MELANOTAN-II-10MG.jpg" },
  { label: "MOTS-C", content: "10 mg", file: "MOTS-C-10MG.jpg" },
  { label: "MOTS-C", content: "40 mg", file: "MOTS-C-40MG.jpg" },
  { label: "NAD+", content: "500 mg", file: "NAD+-500MG.jpg" },
  { label: "NAD+", content: "1000 mg", file: "NAD+-1000MG.jpg" },
  { label: "OXYTOCIN", content: "5 mg", file: "OXYTOCIN-5MG.jpg" },
  { label: "PE-22-28", content: "10 mg", file: "PE-22-28-10MG.jpg" },
  { label: "PT-141", content: "10 mg", file: "PT-141-10MG.jpg" },
  { label: "RECONSTITUTION SOLUTION", content: "10 mL", file: "RECONSTITUTION-SOLUTION-10ML.jpg" },
  { label: "RECONSTITUTION SOLUTION", content: "30 mL", file: "RECONSTITUTION-SOLUTION-30ML.jpg" },
  { label: "SELANK", content: "10 mg", file: "SELANK-10MG.jpg" },
  { label: "SEMAX", content: "10 mg", file: "SEMAX-10MG.jpg" },
  { label: "SERMORELIN", content: "10 mg", file: "SERMORELIN-10MG.jpg" },
  { label: "SS-31", content: "10 mg", file: "SS-31-10MG.jpg" },
  { label: "TB-500", content: "5 mg", file: "TB-500-5MG.jpg" },
  { label: "TB-500", content: "10 mg", file: "TB-500-10MG.jpg" },
  { label: "TESA/IPA BLEND", content: "15 mg", file: "TESA-IPA-BLEND-15MG.jpg" },
  { label: "TESAMORELIN", content: "10 mg", file: "TESAMORELIN-10MG.jpg" },
  { label: "THYMOSIN ALPHA-1", content: "5 mg", file: "THYMOSIN-ALPHA-1-5MG.jpg" },
  { label: "WOLVERINE", content: "20 mg", file: "WOLVERINE-20MG.jpg" },
];

/** Uppercase, drop everything but letters, digits and "+". "GHK-Cu" → "GHKCU", "50 mg" → "50MG". */
export function normKey(s: string): string {
  return s.toUpperCase().replace(/[^A-Z0-9+]/g, "");
}

const BY_KEY = new Map(VIAL_IMAGE_MAP.map((e) => [`${normKey(e.label)}|${normKey(e.content)}`, e]));
const FILES = new Set(VIAL_IMAGE_MAP.map((e) => e.file));

export function isMappedFile(file: string): boolean {
  return FILES.has(file);
}

/**
 * Find the Appendix A entry for a WooCommerce product name + size attribute.
 * Product display names such as "GHK-Cu | Research peptide" are reduced to the
 * part before "|". `aliases` lets the catalog owner map renamed products.
 */
export function findVialImage(productName: string, content: string, aliases: string[] = []): VialImageEntry | null {
  const names = [productName.split("|")[0], ...aliases];
  for (const n of names) {
    const hit = BY_KEY.get(`${normKey(n)}|${normKey(content)}`);
    if (hit) return hit;
  }
  return null;
}

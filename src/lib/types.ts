export type Category = "peptide" | "blend" | "non-peptide" | "reagent";

export type ImageStatus =
  | { state: "assigned"; file: string; alt: string }
  | { state: "missing-file"; file: string; reason: string } // mapped in Appendix A, file not found in private/vial-images
  | { state: "no-mapping"; reason: string }; // no Appendix A entry for this compound + size

export type Variant = {
  id: string;
  sku: string;
  /** Verified content per vial, e.g. "50 mg". */
  content: string;
  /** Pack count, e.g. 1. */
  packCount: number;
  /** Container capacity, if the catalog owner records it (e.g. "3 mL"). Never a dose. */
  containerCapacity?: string;
  price: number | null;
  inStock: boolean;
  stockQuantity: number | null;
  image: ImageStatus;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Short neutral descriptor, e.g. "Research peptide". */
  descriptor: string;
  aliases: string[];
  category: Category;
  /** Blend components with documented amount per component. */
  components?: { name: string; amount: string }[];
  /** Approved, editorial-rule-compliant specification copy (plain text paragraphs). */
  specification: string[];
  specs: { label: string; value: string }[];
  variants: Variant[];
  /** True when sourced from the staging fixture rather than WooCommerce. */
  isTestData?: boolean;
};

export type LotStatus = "released" | "pending" | "quarantined" | "archived";

export type Assay = {
  name: string;
  analyte: string;
  result: string;
  units?: string;
  method: string;
  qualifier?: string;
  specLimit?: string;
};

export type Report = {
  issuer: string;
  issuerIsIndependent: boolean;
  reportId: string;
  reportDate: string;
  /** Path to the original PDF hosted by Cypher (label: "Download report"). */
  pdfPath?: string;
  /** Issuer-hosted verification link (label: "Verify with issuing lab"). */
  verifyUrl?: string;
  assays: Assay[];
  revision: number;
  correctionNote?: string;
};

export type Lot = {
  publicId: string; // exactly as printed on the vial
  aliases: string[]; // old label codes that must keep resolving
  productSlug: string;
  sku: string;
  receivedDate: string;
  status: LotStatus;
  report: Report | null;
  history: { date: string; status: LotStatus; note: string }[];
  isTestData?: boolean;
};

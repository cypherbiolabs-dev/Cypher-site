# WooCommerce product import

`cypher-products-import.csv` creates all 39 products and 50 sizes from Appendix A,
ready for the storefront.

Regenerate after changing `src/lib/vialImages.ts`:
`python3 scripts/make-woocommerce-import.py src/lib/vialImages.ts woocommerce/cypher-products-import.csv`

## Import
1. WordPress admin → **Products → Import** → choose the CSV → **Continue**.
2. Leave "Update existing products" unticked. On the column-mapping screen keep the
   defaults (the `Meta:` columns map to custom fields automatically) → **Run the importer**.

## What it sets
- Every product is a **variable product** with one attribute, **Size** (e.g. `50 mg`), and one
  variation per size. The storefront reads "Size" as content per vial.
- Products import as **drafts** and every size as **out of stock**, so nothing is visible or
  purchasable until you review it.
- SKUs are a proposed scheme: product `CBL-GHK-CU`, size `CBL-GHK-CU-50MG`. Edit freely, but lot
  records in `data/lots.json` must use the same size SKU.
- Categories: Peptides, Blends, Non-peptide, Reagents (the storefront groups the catalog by these).
- Custom fields: `cbl_descriptor` (product), `cbl_vial_image` (exact Appendix A file) and
  `cbl_pack_count` = 1 (each size).

## Left for you to fill in
- **Regular price** and **stock** on each size.
- **Short description**: approved specification copy that follows the sitewide editorial rule.
- Blend components with the documented amount per component (custom field `cbl_components`).
- Images are matched by the storefront from `private/vial-images/`, so the CSV uploads none.

# Cypher Bio Labs storefront (staging)

Next.js 15 + TypeScript, mobile-first. WooCommerce is the source of truth for products, vial sizes, prices and inventory.

## Run
```
cp .env.example .env.local   # fill in values
npm install && npm run dev
```
Without WooCommerce credentials the site shows a clearly marked TEST catalog (GHK-Cu 50/100 mg, three test lots).

## Assets still to drop in
| What | Where |
|---|---|
| Official logo | ✅ installed: `public/brand/cypher-logo.webp` (unaltered, transparent) |
| Campaign palette art (colour reference only, not published) | ✅ `private/brand-reference/campaign-palette.webp` |
| Vial-label reference (navy/teal sampling) | not yet supplied |
| Vial images (all 50, Appendix A filenames) | ✅ committed in `private/vial-images/`; run `npm run check:vials` to verify 50/50 |
| Higgsfield hero poster + 6 s loop | `public/hero/lab-poster.png` and `public/hero/lab-loop.mp4` |

Vial images are served only through the gated `/api/vial-image` route, and are blocked in production until `VIAL_IMAGES_PUBLIC_APPROVED=true` (the labels' printed wording conflicts with the editorial rule). Any variation without a mapped file is flagged "Image unassigned — flagged for review".

## WooCommerce price updates
Create a WooCommerce webhook (Product updated) → `https://<site>/api/revalidate` with secret = `WC_WEBHOOK_SECRET`. A price change then shows on catalog, product page and cart without a redeploy. Size attribute: "Size" or "Content per vial". Optional product meta: `cbl_aliases`, `cbl_descriptor`, `cbl_specs`, `cbl_components`; variation meta: `cbl_vial_image`, `cbl_pack_count`, `cbl_container_capacity`. Product categories `blends`, `non-peptide`, `reagents` drive catalog grouping.

## WooCommerce product import
See `woocommerce/README.md`: one CSV creates all 39 products and 50 sizes as drafts.

## Lots
Maintained in `data/lots.json` (shape: `Lot` in `src/lib/types.ts`) until the lot/report admin is built. A pack is purchasable only when in stock AND it has a released lot.

## Gate
`src/middleware.ts` gates every route and `/api/*` (only `/gate`, `/privacy`, `/brand/*`, the webhook are open). Signed session cookie bound to `GATE_VERSION` in `src/lib/config.ts`; bump it when the wording changes.

## Payments
Live checkout is disabled server-side (`src/lib/payments.ts`). `/checkout`, `/checkout/payment` and `/pay/{token}` render a closed notice and collect nothing.

import "server-only";
import type { Lot, Product } from "./types";
import { resolveVialImage } from "./vialImageFs";

/**
 * STAGING TEST DATA — used only while WooCommerce env vars are not set.
 * Blueprint §9 "first build milestone": one product family, two clearly
 * marked test variants, an older lot, a released lot and a pending report.
 * Every value here is a placeholder, not an analytical result or a real price.
 */
export function fixtureProducts(): Product[] {
  const name = "GHK-Cu";
  return [
    {
      id: "test-ghk-cu",
      slug: "ghk-cu",
      name,
      descriptor: "Research peptide",
      aliases: ["GHK-Copper", "Copper tripeptide-1"],
      category: "peptide",
      specification: [
        "Lyophilized solid supplied in a sealed glass vial. Content per vial is stated for each pack below.",
        "Specification limits and measured results are listed separately. Measured results apply only to the lot named on the report.",
      ],
      specs: [
        { label: "Form", value: "Lyophilized solid" },
        { label: "Storage", value: "Store sealed at −20 °C, protected from light" },
        { label: "Specification (purity, HPLC)", value: "TEST — set by quality reviewer" },
      ],
      isTestData: true,
      variants: [
        {
          id: "test-ghk-50",
          sku: "TEST-GHKCU-50",
          content: "50 mg",
          packCount: 1,
          containerCapacity: "3 mL",
          price: 1,
          inStock: true,
          stockQuantity: 12,
          image: resolveVialImage(name, "50 mg", []),
        },
        {
          id: "test-ghk-100",
          sku: "TEST-GHKCU-100",
          content: "100 mg",
          packCount: 1,
          containerCapacity: "3 mL",
          price: 2,
          inStock: true,
          stockQuantity: 4,
          image: resolveVialImage(name, "100 mg", []),
        },
      ],
    },
    {
      id: "test-ahk-cu",
      slug: "ahk-cu",
      name: "AHK-Cu",
      descriptor: "Research peptide",
      aliases: [],
      category: "peptide",
      specification: ["Lyophilized solid supplied in a sealed glass vial. Content per vial is stated for each pack below."],
      specs: [{ label: "Form", value: "Lyophilized solid" }],
      isTestData: true,
      variants: [
        { id: "test-ahk-50", sku: "TEST-AHKCU-50", content: "50 mg", packCount: 1, price: 1, inStock: true, stockQuantity: 5, image: resolveVialImage("AHK-Cu", "50 mg", []) },
        { id: "test-ahk-100", sku: "TEST-AHKCU-100", content: "100 mg", packCount: 1, price: 2, inStock: true, stockQuantity: 5, image: resolveVialImage("AHK-Cu", "100 mg", []) },
      ],
    },
    {
      id: "test-recon",
      slug: "reconstitution-solution",
      name: "Reconstitution Solution",
      descriptor: "Laboratory reagent",
      aliases: [],
      category: "reagent",
      specification: ["Sterile-filtered solution supplied in a sealed glass vial. Volume per vial is stated for each pack below."],
      specs: [],
      isTestData: true,
      variants: [
        { id: "test-recon-10", sku: "TEST-RECON-10", content: "10 mL", packCount: 1, price: 1, inStock: true, stockQuantity: 5, image: resolveVialImage("RECONSTITUTION SOLUTION", "10 mL", []) },
        { id: "test-recon-30", sku: "TEST-RECON-30", content: "30 mL", packCount: 1, price: 2, inStock: true, stockQuantity: 5, image: resolveVialImage("RECONSTITUTION SOLUTION", "30 mL", []) },
      ],
    },
  ];
}

export function fixtureLots(): Lot[] {
  return [
    {
      publicId: "CBL-TEST-24A01",
      aliases: ["CBLTEST24A01-OLD"],
      productSlug: "ghk-cu",
      sku: "TEST-GHKCU-50",
      receivedDate: "2026-06-02",
      status: "archived",
      isTestData: true,
      report: {
        issuer: "TEST ISSUER (placeholder)",
        issuerIsIndependent: false,
        reportId: "TEST-RPT-0001",
        reportDate: "2026-06-10",
        assays: [
          { name: "Purity", analyte: "GHK-Cu", result: "TEST", units: "% area", method: "HPLC-UV", specLimit: "TEST" },
          { name: "Identity", analyte: "GHK-Cu", result: "TEST", method: "LC-MS" },
        ],
        revision: 1,
      },
      history: [
        { date: "2026-06-02", status: "pending", note: "Received, held for review." },
        { date: "2026-06-11", status: "released", note: "Report matched to lot and SKU; released." },
        { date: "2026-09-30", status: "archived", note: "Sold out. Record kept for prior buyers." },
      ],
    },
    {
      publicId: "CBL-TEST-26K07",
      aliases: [],
      productSlug: "ghk-cu",
      sku: "TEST-GHKCU-50",
      receivedDate: "2026-11-03",
      status: "released",
      isTestData: true,
      report: {
        issuer: "TEST ISSUER (placeholder)",
        issuerIsIndependent: false,
        reportId: "TEST-RPT-0002",
        reportDate: "2026-11-12",
        assays: [
          { name: "Purity", analyte: "GHK-Cu", result: "TEST", units: "% area", method: "HPLC-UV", specLimit: "TEST" },
          { name: "Identity", analyte: "GHK-Cu", result: "TEST", method: "LC-MS" },
          { name: "Content", analyte: "GHK-Cu", result: "TEST", units: "mg/vial", method: "HPLC-UV" },
        ],
        revision: 1,
      },
      history: [
        { date: "2026-11-03", status: "pending", note: "Received, held for review." },
        { date: "2026-11-13", status: "released", note: "Report matched to lot and SKU; released." },
      ],
    },
    {
      publicId: "CBL-TEST-26K19",
      aliases: [],
      productSlug: "ghk-cu",
      sku: "TEST-GHKCU-100",
      receivedDate: "2026-11-19",
      status: "pending",
      isTestData: true,
      report: null,
      history: [{ date: "2026-11-19", status: "pending", note: "Received, held for review. Report pending." }],
    },
  ];
}

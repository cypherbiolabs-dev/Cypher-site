/**
 * Central site configuration. Everything that changes per environment is read
 * from env vars; see .env.example.
 */
export const GATE_VERSION = "2026-11-29";
export const GATE_COOKIE = "cbl_gate";
/** Server-side lifetime of a gate confirmation, even if the browser keeps the session cookie. */
export const GATE_TTL_SECONDS = 12 * 60 * 60;

export const INTENDED_USE = "For laboratory research only.";

export const MARKETING_OPT_IN_WORDING = "Email me Cypher Bio Labs news and promo codes.";

export const WHATSAPP = {
  display: "(505) 289-0007",
  href: "https://wa.me/15052890007",
};

export const SITE_STAGE: "staging" | "production" =
  process.env.SITE_STAGE === "production" ? "production" : "staging";

/**
 * Catalog-wide origin/testing statement (blueprint §3 and §6). Off until the
 * owner confirms origin + testing records cover every compound and lot.
 */
export const ORIGIN_AND_TESTING_CLAIMS_APPROVED =
  process.env.ORIGIN_AND_TESTING_CLAIMS_APPROVED === "true";

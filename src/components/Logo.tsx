import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

/**
 * Official Cypher Bio Labs logo (brushed-chrome ring, cyan three-bar E,
 * "Research Compounds" + "Research ∣ Discover ∣ Results").
 *
 * Master artwork: public/brand/cypher-logo.webp (1495×1052, transparent
 * background), supplied by the owner Dec 2 and used unaltered. The artwork is used unaltered;
 * aspect ratio is preserved. Until that file exists, a plain text wordmark is
 * shown and flagged in staging, so no derivative of the logo is invented.
 */
const CANDIDATES = ["cypher-logo.svg", "cypher-logo.webp", "cypher-logo.png"];
const LOGO_SIZE = { width: Number(process.env.LOGO_WIDTH ?? 1495), height: Number(process.env.LOGO_HEIGHT ?? 1052) };

function findLogo(): string | null {
  for (const f of CANDIDATES) {
    if (fs.existsSync(path.join(process.cwd(), "public", "brand", f))) return `/brand/${f}`;
  }
  return null;
}

export default function Logo({ variant = "dark", priority = false, compact = false }: { variant?: "dark"; priority?: boolean; compact?: boolean }) {
  const src = findLogo();
  if (src) {
    return (
      <Image
        src={src}
        alt="Cypher Bio Labs — Research Compounds. Research | Discover | Results"
        width={LOGO_SIZE.width}
        height={LOGO_SIZE.height}
        priority={priority}
        className={compact ? "logo-img logo-compact" : "logo-img"}
      />
    );
  }
  return (
    <span className={`logo-wordmark ${variant}`} data-placeholder="official-logo-missing" title="Placeholder: official logo file not yet supplied">
      <span className="logo-word">CYPHER</span>
      <span className="logo-sub">BIO LABS</span>
    </span>
  );
}

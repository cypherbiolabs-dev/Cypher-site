// Verifies private/vial-images against the Appendix A map (all 50 files).
// Usage: node scripts/check-vial-images.mjs
import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync(path.join(process.cwd(), "src/lib/vialImages.ts"), "utf8");
const files = [...src.matchAll(/file: "([^"]+)"/g)].map((m) => m[1]);
const dir = path.join(process.cwd(), "private/vial-images");
const present = new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []);
const missing = files.filter((f) => !present.has(f));
const extra = [...present].filter((f) => f !== ".gitkeep" && !files.includes(f));
console.log(`Appendix A entries: ${files.length}`);
console.log(`Present: ${files.length - missing.length}`);
if (missing.length) console.log(`MISSING (variation will be flagged, image unassigned):\n  ${missing.join("\n  ")}`);
if (extra.length) console.log(`Not in Appendix A (ignored):\n  ${extra.join("\n  ")}`);
process.exit(missing.length ? 1 : 0);

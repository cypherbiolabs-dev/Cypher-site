import fs from "node:fs";
import path from "node:path";
import { isMappedFile } from "@/lib/vialImages";
import { VIAL_IMAGE_DIR } from "@/lib/vialImageFs";
import { SITE_STAGE } from "@/lib/config";

/**
 * Serves Appendix A vial artwork from private/vial-images. Gated by
 * middleware like every storefront route. Only exact Appendix A filenames are
 * served (no path traversal). In production the files stay private until
 * VIAL_IMAGES_PUBLIC_APPROVED=true, because the supplied labels carry wording
 * that conflicts with the sitewide editorial rule.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const file = decodeURIComponent((await params).file);
  if (!isMappedFile(file)) return new Response("Not found", { status: 404 });
  if (SITE_STAGE === "production" && process.env.VIAL_IMAGES_PUBLIC_APPROVED !== "true") {
    return new Response("Not available", { status: 404 });
  }
  const full = path.join(VIAL_IMAGE_DIR, file);
  if (!fs.existsSync(full)) return new Response("Not found", { status: 404 });
  const type = file.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
  return new Response(fs.readFileSync(full), {
    headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600", "X-Robots-Tag": "noindex" },
  });
}

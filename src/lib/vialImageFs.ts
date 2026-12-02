import "server-only";
import fs from "node:fs";
import path from "node:path";
import { findVialImage, isMappedFile } from "./vialImages";
import type { ImageStatus } from "./types";

export const VIAL_IMAGE_DIR = path.join(process.cwd(), "private", "vial-images");

export function vialFileExists(file: string): boolean {
  if (!isMappedFile(file)) return false;
  return fs.existsSync(path.join(VIAL_IMAGE_DIR, file));
}

/**
 * Resolve the image for one variation. An explicit filename stored on the
 * WooCommerce variation (meta `cbl_vial_image`) wins, but it must still be an
 * Appendix A file. Otherwise match on product name + content per vial.
 */
export function resolveVialImage(productName: string, content: string, aliases: string[], explicitFile?: string | null): ImageStatus {
  const label = productName.split("|")[0].trim();
  if (explicitFile) {
    if (!isMappedFile(explicitFile)) {
      return { state: "no-mapping", reason: `Variation meta names "${explicitFile}", which is not an Appendix A file.` };
    }
    return vialFileExists(explicitFile)
      ? { state: "assigned", file: explicitFile, alt: `${label} ${content} vial label` }
      : { state: "missing-file", file: explicitFile, reason: "Mapped file not found in private/vial-images." };
  }
  const entry = findVialImage(productName, content, aliases);
  if (!entry) return { state: "no-mapping", reason: `No Appendix A image for ${label} ${content}.` };
  return vialFileExists(entry.file)
    ? { state: "assigned", file: entry.file, alt: `${entry.label} ${entry.content} vial label` }
    : { state: "missing-file", file: entry.file, reason: "Mapped file not found in private/vial-images." };
}

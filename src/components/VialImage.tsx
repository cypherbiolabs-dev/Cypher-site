import Image from "next/image";
import type { ImageStatus } from "@/lib/types";
import { SITE_STAGE } from "@/lib/config";

/**
 * Shows the Appendix A vial artwork for a variation. Images are streamed from
 * the gated /api/vial-image route. When unassigned, a neutral label-styled
 * placeholder is shown and (in staging) the review flag is visible.
 */
export default function VialImage({ image, name, content, size = "card" }: { image: ImageStatus; name: string; content: string; size?: "card" | "large" }) {
  // Supplied vial artwork is 1125×2000 (9:16); whole vial is always shown.
  const dims = size === "large" ? { w: 450, h: 800 } : { w: 225, h: 400 };
  if (image.state === "assigned") {
    return (
      <div className={`vial-frame vial-${size}`}>
        <Image
          src={`/api/vial-image/${encodeURIComponent(image.file)}`}
          alt={image.alt}
          width={dims.w}
          height={dims.h}
          unoptimized
          className="vial-img"
        />
      </div>
    );
  }
  return (
    <div className={`vial-frame vial-${size} vial-unassigned`} role="img" aria-label={`${name} ${content}: image not yet available`}>
      <div className="vial-placeholder">
        <span className="vp-name">{name}</span>
        <span className="vp-content mono">{content}</span>
      </div>
      {SITE_STAGE === "staging" && (
        <p className="review-flag">
          Image unassigned — flagged for review. {image.reason}
          {image.state === "missing-file" && <> Expected file: <code>{image.file}</code></>}
        </p>
      )}
    </div>
  );
}

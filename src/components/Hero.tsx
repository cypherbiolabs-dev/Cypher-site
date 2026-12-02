"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Higgsfield laboratory hero (blueprint §3).
 * - Poster shown immediately; video (6 s seamless loop) fades in when ready.
 * - Desktop: gentle pointer parallax — background media and a foreground
 *   glass-glare layer move at different rates, easing back to center.
 * - Phones: media is framed below the copy; normal touch scrolling.
 * - prefers-reduced-motion or video failure → still poster, no parallax.
 * - Pause control. Logo, headline and buttons are stationary overlays.
 */
export default function Hero({
  posterSrc,
  videoSrc,
  emblem,
  trustLine,
}: {
  posterSrc: string | null;
  videoSrc: string | null;
  emblem: React.ReactNode;
  trustLine: string | null;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [videoOk, setVideoOk] = useState(Boolean(videoSrc));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pointer parallax, desktop fine pointers only.
  useEffect(() => {
    const el = stage.current;
    if (!el || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      el.style.setProperty("--px", cx.toFixed(4));
      el.style.setProperty("--py", cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (paused || reduced) v.pause();
    else v.play().catch(() => setVideoOk(false));
  }, [paused, reduced, videoOk]);

  const showVideo = Boolean(videoSrc) && videoOk && !reduced;

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-stage" ref={stage}>
        <div className="hero-media" aria-hidden="true">
          <div className="hero-layer hero-bg">
            {posterSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={posterSrc} alt="" className="hero-poster" fetchPriority="high" />
            ) : (
              <div className="hero-fallback" />
            )}
            {showVideo && (
              <video
                ref={video}
                className="hero-video"
                src={videoSrc!}
                poster={posterSrc ?? undefined}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                onError={() => setVideoOk(false)}
              />
            )}
          </div>
          <div className="hero-layer hero-fg" />
          <div className="hero-shade" />
        </div>

        <div className="container hero-copy">
          <div className="hero-emblem">{emblem}</div>
          <h1 id="hero-heading">Research compounds, documented by lot.</h1>
          <p className="hero-lede">
            Browse compound specifications or enter the lot number printed on your vial to find its analytical report.
          </p>
          <div className="hero-actions">
            <Link href="/shop" className="btn btn-primary">Browse catalog</Link>
            <Link href="/coa" className="btn btn-ghost">Verify a lot</Link>
          </div>
          {trustLine && <p className="hero-trust">{trustLine}</p>}
        </div>

        {showVideo && (
          <button type="button" className="hero-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
            {paused ? "Play background" : "Pause background"}
          </button>
        )}
      </div>
    </section>
  );
}

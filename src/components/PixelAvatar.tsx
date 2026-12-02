import { type RefObject, useEffect, useRef } from "react";

// Profile photo that crumbles into pixels on hover: the photo turns into a mosaic, the
// pixels scatter outward in a wave from the pointer and float there, then fly back and
// reassemble when the pointer leaves. Mouse only; skipped under reduced motion.

const CELL = 3; // px per mosaic pixel
const PAD = 32; // room around the photo for the scatter

type Cell = {
  color: string;
  hx: number;
  hy: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number;
  phase: number;
};

// With `video`, the avatar is a looping clip in a rounded square; the mosaic is sampled
// from whatever frame is showing when the pointer comes in.
export function PixelAvatar({
  src,
  alt,
  video,
  poster,
}: {
  src: string;
  alt: string;
  video?: string;
  poster?: string;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const imgRef = useRef<HTMLImageElement | HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !img || !canvas || !ctx) return;
    const isVideo = img instanceof HTMLVideoElement;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cells: Cell[] = [];
    let GRID = 16; // pixels across the photo, set from its size
    let size = 0;
    let cell = 0;
    let frame = 0;
    let hovering = false;
    let changedAt = 0;

    const build = () => {
      size = wrap.getBoundingClientRect().width;
      const mw = img instanceof HTMLVideoElement ? img.videoWidth : img.naturalWidth;
      const mh = img instanceof HTMLVideoElement ? img.videoHeight : img.naturalHeight;
      const ready = img instanceof HTMLVideoElement ? img.readyState >= 2 : img.complete;
      if (!size || !mw || !ready) return false;
      GRID = Math.max(8, Math.round(size / CELL));
      cell = size / GRID;

      const probe = document.createElement("canvas");
      probe.width = GRID;
      probe.height = GRID;
      const p = probe.getContext("2d", { willReadFrequently: true });
      if (!p) return false;
      // Same crop as object-fit: cover on a square.
      const s = Math.min(mw, mh);
      p.drawImage(img, (mw - s) / 2, (mh - s) / 2, s, s, 0, 0, GRID, GRID);
      const data = p.getImageData(0, 0, GRID, GRID).data;

      // Shape of the avatar: a circle for the photo, a rounded square for the video
      // (corner radius read from CSS so the mosaic matches it).
      const radiusPx = isVideo ? parseFloat(getComputedStyle(img).borderTopLeftRadius) || 0 : 0;
      const rc = (radiusPx / size) * GRID;
      const inside = (x: number, y: number) => {
        if (!isVideo) return Math.hypot(x - GRID / 2, y - GRID / 2) <= GRID / 2;
        const cx = Math.min(Math.max(x, rc), GRID - rc);
        const cy = Math.min(Math.max(y, rc), GRID - rc);
        return Math.hypot(x - cx, y - cy) <= rc;
      };

      cells = [];
      for (let gy = 0; gy < GRID; gy += 1) {
        for (let gx = 0; gx < GRID; gx += 1) {
          if (!inside(gx + 0.5, gy + 0.5)) continue;
          const i = (gy * GRID + gx) * 4;
          const hx = gx * cell;
          const hy = gy * cell;
          cells.push({
            color: `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`,
            hx,
            hy,
            tx: hx,
            ty: hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            delay: 0,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round((size + PAD * 2) * dpr);
      canvas.height = Math.round((size + PAD * 2) * dpr);
      canvas.style.width = `${size + PAD * 2}px`;
      canvas.style.height = `${size + PAD * 2}px`;
      ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
      return true;
    };

    const tick = (now: number) => {
      const t = now - changedAt;
      let settled = true;

      for (const c of cells) {
        let tx = c.hx;
        let ty = c.hy;
        if (hovering && t > c.delay) {
          // Scattered and gently floating.
          tx = c.tx + Math.sin(now / 520 + c.phase) * 1.6;
          ty = c.ty + Math.cos(now / 610 + c.phase) * 1.6;
        }
        if (!hovering && t < c.delay) {
          tx = c.x;
          ty = c.y;
        }
        c.vx = (c.vx + (tx - c.x) * 0.09) * 0.8;
        c.vy = (c.vy + (ty - c.y) * 0.09) * 0.8;
        c.x += c.vx;
        c.y += c.vy;
        if (Math.abs(c.x - c.hx) > 0.3 || Math.abs(c.y - c.hy) > 0.3 || Math.abs(c.vx) > 0.05) settled = false;
      }

      ctx.clearRect(-PAD, -PAD, size + PAD * 2, size + PAD * 2);
      const sq = cell - 0.6;
      for (const c of cells) {
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.y, sq, sq);
      }

      if (!hovering && settled) {
        // Back together: hand over to the real photo.
        wrap.classList.remove("is-pixelated");
        ctx.clearRect(-PAD, -PAD, size + PAD * 2, size + PAD * 2);
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // A video changes frame to frame, so resample it on every hover.
      if ((isVideo || !cells.length) && !build()) return;
      const rect = wrap.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const center = size / 2;

      for (const c of cells) {
        // Pixels drift out from the centre and away from the pointer; the ones nearest
        // the pointer travel furthest, so the face stays readable as a loose mosaic.
        const dx = c.hx + cell / 2 - center;
        const dy = c.hy + cell / 2 - center;
        const d = Math.hypot(dx, dy) || 1;
        const ax = c.hx - px;
        const ay = c.hy - py;
        const a = Math.hypot(ax, ay) || 1;
        const near = Math.max(0, 1 - a / size);
        const push = 1.5 + Math.random() * 4;
        const kick = near * near * (7 + Math.random() * 10);
        c.tx = c.hx + (dx / d) * push + (ax / a) * kick + (Math.random() - 0.5) * 3;
        c.ty = c.hy + (dy / d) * push + (ay / a) * kick + (Math.random() - 0.5) * 3 + 2;
        // The wave starts where the pointer came in.
        c.delay = a * 3;
      }

      hovering = true;
      changedAt = performance.now();
      wrap.classList.add("is-pixelated");
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      if (!hovering) return;
      hovering = false;
      changedAt = performance.now();
      for (const c of cells) c.delay = Math.random() * 120;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, [src, video]);

  return (
    <span className="pixel-avatar" ref={wrapRef}>
      {video ? (
        <video
          className="profile-avatar profile-avatar--video"
          src={video}
          poster={poster ?? src}
          width="256"
          height="256"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={alt}
          ref={imgRef as RefObject<HTMLVideoElement>}
        />
      ) : (
        <img className="profile-avatar" src={src} alt={alt} width="400" height="400" ref={imgRef as RefObject<HTMLImageElement>} />
      )}
      {/* 0×0 until the effect sizes it, so it never sticks out on touch screens. */}
      <canvas className="pixel-avatar__canvas" ref={canvasRef} width={0} height={0} aria-hidden="true" />
    </span>
  );
}

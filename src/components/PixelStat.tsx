import { useEffect, useRef, useState } from "react";

// A stat figure drawn as pixel art on a canvas. The pixels fly in to form the figure when it
// scrolls into view, then sparks keep peeling off it and fading; the pointer pushes pixels
// aside. The real text stays in the DOM for assistive tech. The loop only runs on screen,
// and under prefers-reduced-motion the figure is drawn once, still.

const CELL = 4; // CSS px per pixel
const FONT = '500 52px "Switzer", ui-sans-serif, system-ui, sans-serif';
const COVERAGE = 0.34; // share of a cell the glyph must cover to light it
const PAD_X = 40; // room on the right for sparks to fly into
const PAD_Y = 28; // room above

type Pixel = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; delay: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; age: number; accent: boolean };

// Rasterises the figure in the site's own typeface onto a coarse grid, so the pixel version
// keeps Switzer's shapes.
function layout(text: string) {
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return { pixels: [], width: 0, height: 0 };
  probe.font = FONT;
  const metrics = probe.measureText(text);
  const ascent = Math.ceil(metrics.actualBoundingBoxAscent);
  const width = Math.ceil(metrics.actualBoundingBoxRight + metrics.actualBoundingBoxLeft) + 2;
  const height = ascent + Math.ceil(metrics.actualBoundingBoxDescent) + 1;
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);

  const canvas = probe.canvas;
  canvas.width = cols * CELL;
  canvas.height = rows * CELL;
  probe.font = FONT;
  probe.fillStyle = "#000";
  probe.fillText(text, metrics.actualBoundingBoxLeft + 1, ascent);
  const data = probe.getImageData(0, 0, canvas.width, canvas.height).data;

  const pixels: { hx: number; hy: number }[] = [];
  for (let gy = 0; gy < rows; gy += 1) {
    for (let gx = 0; gx < cols; gx += 1) {
      let sum = 0;
      for (let y = 0; y < CELL; y += 1) {
        for (let x = 0; x < CELL; x += 1) {
          sum += data[((gy * CELL + y) * canvas.width + gx * CELL + x) * 4 + 3];
        }
      }
      if (sum / (CELL * CELL * 255) >= COVERAGE) pixels.push({ hx: gx * CELL, hy: PAD_Y + gy * CELL });
    }
  }

  return { pixels, width: cols * CELL, height: rows * CELL };
}

export function PixelStat({ value }: { value: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    let alive = true;
    document.fonts.load(FONT, value).finally(() => alive && setFontReady(true));
    return () => {
      alive = false;
    };
  }, [value]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !fontReady) return;

    const { pixels: homes, width, height } = layout(value);
    const W = width + PAD_X;
    const H = height + PAD_Y;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pixels: Pixel[] = homes.map((home) => ({
      ...home,
      x: home.hx + (Math.random() - 0.5) * 60,
      y: home.hy + (Math.random() - 0.5) * 50,
      vx: 0,
      vy: 0,
      delay: home.hx * 4 + Math.random() * 140,
    }));
    const sparks: Spark[] = [];
    let pointer: { x: number; y: number } | null = null;
    let started = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    const readColors = () => {
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
      return { ink: getComputedStyle(canvas).color, accent: accent || "#ca3f2f" };
    };
    let palette = readColors();

    const draw = (assembled: boolean) => {
      const { ink, accent } = palette;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink;
      const size = CELL - 0.7;
      for (const p of pixels) {
        const x = assembled ? p.hx : p.x;
        const y = assembled ? p.hy : p.y;
        ctx.globalAlpha = assembled ? 1 : Math.max(0, Math.min(1, 1 - Math.hypot(x - p.hx, y - p.hy) / 60));
        ctx.fillRect(x, y, size, size);
      }
      for (const s of sparks) {
        const t = s.age / s.life;
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.fillStyle = s.accent ? accent : ink;
        const sz = size * (1 - t * 0.6);
        ctx.fillRect(s.x, s.y, sz, sz);
      }
      ctx.globalAlpha = 1;
    };

    if (reduced) {
      draw(true);
      const still = new MutationObserver(() => {
        palette = readColors();
        draw(true);
      });
      still.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => still.disconnect();
    }

    const tick = (now: number) => {
      if (!started) started = now;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const elapsed = now - started;

      // Pixels spring home (after their stagger) and dodge the pointer.
      for (const p of pixels) {
        if (elapsed < p.delay) continue;
        let tx = p.hx;
        let ty = p.hy;
        if (pointer) {
          const dx = p.hx - pointer.x;
          const dy = p.hy - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 26 && d > 0) {
            const push = (1 - d / 26) * 9;
            tx += (dx / d) * push;
            ty += (dy / d) * push;
          }
        }
        p.vx = (p.vx + (tx - p.x) * 0.16) * 0.72;
        p.vy = (p.vy + (ty - p.y) * 0.16) * 0.72;
        p.x += p.vx;
        p.y += p.vy;
      }

      // Sparks only peel off while the pointer is on the figure; at rest it stays still.
      if (elapsed > 900 && pixels.length && pointer) {
        if (Math.random() < 14 * dt) {
          const from = pixels[Math.floor(Math.random() * pixels.length)];
          const angle = -Math.PI / 2 + (Math.random() - 0.2) * 1.6;
          const speed = 18 + Math.random() * 42;
          sparks.push({
            x: from.x,
            y: from.y,
            vx: Math.cos(angle) * speed + 10,
            vy: Math.sin(angle) * speed,
            life: 0.7 + Math.random() * 0.8,
            age: 0,
            accent: Math.random() < 0.3,
          });
        }
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 6 * dt;
        if (s.age >= s.life) sparks.splice(i, 1);
      }

      draw(false);
      // Keep going while the pixels are still settling, sparks are alive or the pointer is
      // on the figure; otherwise stop until the next hover or scroll-in.
      const moving = pixels.some((p) => Math.abs(p.x - p.hx) > 0.05 || Math.abs(p.y - p.hy) > 0.05);
      frame = visible && (moving || sparks.length || pointer || elapsed < 1000) ? requestAnimationFrame(tick) : 0;
    };

    const cell = canvas.closest("div") ?? canvas;
    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (visible && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      pointer = null;
    };
    cell.addEventListener("pointermove", onMove as EventListener);
    cell.addEventListener("pointerleave", onLeave);

    // Scatter the pixels again each time the figure comes back into view, so the assembly
    // replays like the other scroll reveals.
    const scatter = () => {
      for (const p of pixels) {
        p.x = p.hx + (Math.random() - 0.5) * 60;
        p.y = p.hy + (Math.random() - 0.5) * 50;
        p.vx = 0;
        p.vy = 0;
      }
      sparks.length = 0;
      started = 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible && started) scatter();
      if (visible && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    });
    observer.observe(canvas);

    // Pick up the new ink when the theme flips; repaint at once if the loop is paused.
    const refresh = () => {
      palette = readColors();
      if (!frame) draw(!reduced && started ? false : true);
    };
    const themeObserver = new MutationObserver(refresh);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", refresh);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      scheme.removeEventListener("change", refresh);
      cell.removeEventListener("pointermove", onMove as EventListener);
      cell.removeEventListener("pointerleave", onLeave);
    };
  }, [value, fontReady]);

  return (
    <span className="pixel-stat">
      <span className="visually-hidden">{value}</span>
      <canvas ref={canvasRef} aria-hidden="true" />
    </span>
  );
}

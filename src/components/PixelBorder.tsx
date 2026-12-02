import { useEffect, useRef } from "react";

// Pixel version of the border shine, matching the pixel stat figures. Drop it inside any
// positioned control: it traces the parent's rounded outline on a coarse pixel grid.
// - On pointer enter, two pixel comets run from the entry point around both sides and meet
//   on the far side, throwing off sparks.
// - With `idle`, a single comet laps the outline every few seconds while it is on screen.
// - On hover the control also fills with a pixel mosaic (a second canvas under its content)
//   that spreads from the pointer and dissolves again on leave. It replaces colour flips.
// The canvas only animates while something is moving, and stays blank under reduced motion.

const CELL = 3; // px per pixel, roughly
const PAD = 16; // room around the control for sparks
const TAIL = 14; // pixels in a comet's tail
const IDLE_EVERY = 5200; // ms between idle laps

type Comet = { pos: number; dir: 1 | -1; speed: number; left: number };
type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; hot: boolean };

function outline(w: number, h: number, r: number) {
  const points: [number, number][] = [];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i < n; i += 1) points.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
  };
  const arc = (cx: number, cy: number, a0: number) => {
    const n = Math.max(1, Math.ceil((Math.PI / 2) * r));
    for (let i = 0; i < n; i += 1) {
      const a = a0 + ((Math.PI / 2) * i) / n;
      points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  line(r, 0, w - r, 0);
  arc(w - r, r, -Math.PI / 2);
  line(w, r, w, h - r);
  arc(w - r, h - r, 0);
  line(w - r, h, r, h);
  arc(r, h - r, Math.PI / 2);
  line(0, h - r, 0, r);
  arc(r, r, Math.PI);
  return points;
}

export function PixelBorder({ idle = false }: { idle?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fillRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fillCanvas = fillRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    const fctx = fillCanvas?.getContext("2d");
    if (!canvas || !fillCanvas || !host || !ctx || !fctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Touch screens never hover, so the effect would only cost memory there.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    host.classList.add("pixel-host");

    let fillCells: { x: number; y: number; alpha: number; at: number }[] = [];
    let fillOn = false;
    let fillChangedAt = 0;
    let fillLast = 0; // when the last cell switches
    let cells: { x: number; y: number; nx: number; ny: number }[] = [];
    let width = 0;
    let height = 0;
    let cellW = CELL;
    let cellH = CELL;
    const comets: Comet[] = [];
    const sparks: Spark[] = [];
    let frame = 0;
    let last = 0;
    let visible = false;
    let idleTimer = 0;

    // Snap the outline to a grid sized so whole pixels land exactly on both edges.
    const build = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      const radius = Math.min(parseFloat(getComputedStyle(host).borderTopLeftRadius) || 0, width / 2, height / 2);
      cellW = width / Math.max(1, Math.round(width / CELL));
      cellH = height / Math.max(1, Math.round(height / CELL));

      const seen = new Set<string>();
      cells = [];
      for (const [x, y] of outline(width, height, radius)) {
        const gx = Math.round(x / cellW);
        const gy = Math.round(y / cellH);
        const key = `${gx},${gy}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const px = gx * cellW;
        const py = gy * cellH;
        const dx = px - width / 2;
        const dy = py - height / 2;
        const d = Math.hypot(dx / width, dy / height) || 1;
        cells.push({ x: px, y: py, nx: dx / width / d, ny: dy / height / d });
      }

      // Mosaic cells inside the rounded shape, one grid step in from the edge.
      fillCells = [];
      const cols = Math.round(width / cellW);
      const rows = Math.round(height / cellH);
      const inside = (x: number, y: number) => {
        const cx = Math.min(Math.max(x, radius), width - radius);
        const cy = Math.min(Math.max(y, radius), height - radius);
        return Math.hypot(x - cx, y - cy) <= radius - 1.5;
      };
      for (let gy = 0; gy < rows; gy += 1) {
        for (let gx = 0; gx < cols; gx += 1) {
          const x = (gx + 0.5) * cellW;
          const y = (gy + 0.5) * cellH;
          if (x < 1.5 || y < 1.5 || x > width - 1.5 || y > height - 1.5 || !inside(x, y)) continue;
          fillCells.push({ x, y, alpha: 0.45 + Math.random() * 0.55, at: 0 });
        }
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [fillCanvas]) {
        c.width = Math.round((width + PAD * 2) * dpr);
        c.height = Math.round((height + PAD * 2) * dpr);
        c.style.width = `${width + PAD * 2}px`;
        c.style.height = `${height + PAD * 2}px`;
        c.style.left = `${-PAD - host.clientLeft}px`;
        c.style.top = `${-PAD - host.clientTop}px`;
      }
      fctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
      canvas.width = Math.round((width + PAD * 2) * dpr);
      canvas.height = Math.round((height + PAD * 2) * dpr);
      canvas.style.width = `${width + PAD * 2}px`;
      canvas.style.height = `${height + PAD * 2}px`;
      canvas.style.left = `${-PAD - host.clientLeft}px`;
      canvas.style.top = `${-PAD - host.clientTop}px`;
      ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    };

    const colors = () => {
      const root = getComputedStyle(document.documentElement);
      return {
        accent: root.getPropertyValue("--color-accent").trim() || "#ca3f2f",
        ink: root.getPropertyValue("--color-foreground").trim() || "#111111",
      };
    };

    // Pixel fill in the host's own text colour, faint enough to keep the label readable.
    const drawFill = (now: number) => {
      fctx.clearRect(-PAD, -PAD, width + PAD * 2, height + PAD * 2);
      const t = now - fillChangedAt;
      const rgb = getComputedStyle(host).color.match(/[\d.]+/g) ?? ["127", "127", "127"];
      const size = Math.min(cellW, cellH) - 0.7;
      for (const c of fillCells) {
        const shown = fillOn ? t >= c.at : t < c.at;
        if (!shown) continue;
        fctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.16 * c.alpha).toFixed(3)})`;
        fctx.fillRect(c.x - size / 2, c.y - size / 2, size, size);
      }
      return t <= fillLast;
    };

    const draw = () => {
      const { accent, ink } = colors();
      const n = cells.length;
      ctx.clearRect(-PAD, -PAD, width + PAD * 2, height + PAD * 2);
      const size = Math.min(cellW, cellH) - 0.6;

      for (const comet of comets) {
        const head = Math.floor(comet.pos);
        for (let k = 0; k < TAIL; k += 1) {
          const cell = cells[(((head - comet.dir * k) % n) + n) % n];
          ctx.globalAlpha = Math.pow(1 - k / TAIL, 1.6) * Math.min(1, comet.left / 6 + 0.2);
          ctx.fillStyle = k < 2 ? ink : accent;
          ctx.fillRect(cell.x - size / 2, cell.y - size / 2, size, size);
        }
      }

      for (const s of sparks) {
        const t = s.age / s.life;
        ctx.globalAlpha = (1 - t) * 0.95;
        ctx.fillStyle = s.hot ? accent : ink;
        const sz = size * (1 - t * 0.5);
        const x = Math.round(s.x / cellW) * cellW;
        const y = Math.round(s.y / cellH) * cellH;
        ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    };

    const spark = (cell: (typeof cells)[number], boost = 1) => {
      const speed = (16 + Math.random() * 34) * boost;
      sparks.push({
        x: cell.x,
        y: cell.y,
        vx: cell.nx * speed + (Math.random() - 0.5) * 14,
        vy: cell.ny * speed + (Math.random() - 0.5) * 14,
        age: 0,
        life: 0.35 + Math.random() * 0.5,
        hot: Math.random() < 0.6,
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const n = cells.length;

      for (let i = comets.length - 1; i >= 0; i -= 1) {
        const comet = comets[i];
        const step = comet.speed * dt;
        comet.pos = (comet.pos + comet.dir * step + n) % n;
        comet.left -= step;
        if (Math.random() < 34 * dt) spark(cells[Math.floor(comet.pos) % n]);
        if (comet.left <= 0) {
          // Where the two hover comets meet, finish with a small burst.
          if (comet.speed > 200) for (let b = 0; b < 4; b += 1) spark(cells[Math.floor(comet.pos) % n], 1.4);
          comets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.96;
        s.vy *= 0.96;
        if (s.age >= s.life) sparks.splice(i, 1);
      }

      draw();
      const filling = drawFill(now);
      frame = comets.length || sparks.length || filling ? requestAnimationFrame(tick) : 0;
      if (!frame) {
        last = 0;
        ctx.clearRect(-PAD, -PAD, width + PAD * 2, height + PAD * 2);
      }
    };

    const start = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      build();
      if (!cells.length) return;
      const rect = host.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      let nearest = 0;
      let best = Infinity;
      cells.forEach((cell, i) => {
        const d = (cell.x - px) ** 2 + (cell.y - py) ** 2;
        if (d < best) {
          best = d;
          nearest = i;
        }
      });
      const half = cells.length / 2;
      const speed = half / 0.55; // both comets meet on the far side in ~0.55s
      comets.length = 0;
      comets.push({ pos: nearest, dir: 1, speed, left: half }, { pos: nearest, dir: -1, speed, left: half });

      fillLast = 0;
      for (const c of fillCells) {
        c.at = Math.hypot(c.x - px, c.y - py) * 2.2 + Math.random() * 70;
        fillLast = Math.max(fillLast, c.at);
      }
      fillOn = true;
      fillChangedAt = performance.now();
      for (let b = 0; b < 6; b += 1) spark(cells[nearest], 1.3);
      start();
    };

    const lap = () => {
      if (visible && !document.hidden) ensureBuilt();
      if (visible && cells.length && !comets.length && !document.hidden) {
        comets.push({ pos: 0, dir: 1, speed: cells.length / 1.5, left: cells.length });
        start();
      }
    };

    const onLeave = () => {
      if (!fillOn) return;
      fillLast = 0;
      for (const c of fillCells) {
        c.at = Math.random() * 160;
        fillLast = Math.max(fillLast, c.at);
      }
      fillOn = false;
      fillChangedAt = performance.now();
      start();
    };

    // Canvases are sized on first use (hover or an idle lap), not on page load.
    let built = false;
    const resize = new ResizeObserver(() => built && build());
    const ensureBuilt = () => {
      if (built) return;
      built = true;
      build();
      resize.observe(host);
    };
    host.addEventListener("pointerenter", ensureBuilt, { capture: true });
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(host);
    if (idle) idleTimer = window.setInterval(lap, IDLE_EVERY);

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(idleTimer);
      resize.disconnect();
      observer.disconnect();
      host.removeEventListener("pointerenter", ensureBuilt, { capture: true });
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.classList.remove("pixel-host");
    };
  }, [idle]);

  // The canvases start empty (0×0) and get their size on first use. A canvas without size
  // attributes is 300×150, which would stick out of small controls and, on touch screens
  // where the effect never runs, widen the page so it pans sideways.
  return (
    <>
      <canvas className="pixel-border pixel-border--fill" ref={fillRef} width={0} height={0} aria-hidden="true" />
      <canvas className="pixel-border" ref={canvasRef} width={0} height={0} aria-hidden="true" />
    </>
  );
}

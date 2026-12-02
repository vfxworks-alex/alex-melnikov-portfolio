import type { CSSProperties } from "react";

// Pixel-art section icons on a 9×9 grid, in the same language as the pixel figures and
// outlines. "#" is an ink pixel, "*" an accent pixel. Each pixel flies in from a small
// offset when its section title reveals (styles.css), and two accent sparks keep peeling
// off the icon while it is on screen.

export type PixelIconName = "services" | "stack" | "experience" | "testimonials" | "reach-out";

const ICONS: Record<PixelIconName, string[]> = {
  services: [
    ".....##..",
    "....##...",
    "...##....",
    "..*####..",
    "....##...",
    "...##....",
    "..##.....",
    ".##......",
    ".........",
  ],
  stack: [
    ".........",
    "..#####..",
    ".........",
    ".#######.",
    ".........",
    "****#####",
    ".........",
    ".........",
    ".........",
  ],
  experience: [
    "...###...",
    "...#.#...",
    "#########",
    "#.......#",
    "####*####",
    "#.......#",
    "#.......#",
    "#########",
    ".........",
  ],
  testimonials: [
    "#########",
    "#.......#",
    "#.**.##.#",
    "#.**.##.#",
    "#..#..#.#",
    "#.......#",
    "#########",
    ".##......",
    "##.......",
  ],
  "reach-out": [
    ".........",
    "#########",
    "##.....##",
    "#.#...#.#",
    "#..#.#..#",
    "#...*...#",
    "#.......#",
    "#########",
    ".........",
  ],
};

// Cheap deterministic noise so the fly-in offsets are stable between renders.
const noise = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export function isPixelIcon(name: string): name is PixelIconName {
  return name in ICONS;
}

export function PixelIcon({ name }: { name: PixelIconName }) {
  const pixels: { x: number; y: number; accent: boolean }[] = [];
  ICONS[name].forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell !== ".") pixels.push({ x, y, accent: cell === "*" });
    });
  });

  return (
    <svg className="pixel-icon" viewBox="0 0 9 9" aria-hidden="true" shapeRendering="crispEdges">
      {pixels.map((p, i) => (
        <rect
          className={p.accent ? "is-accent" : undefined}
          x={p.x + 0.1}
          y={p.y + 0.1}
          width="0.8"
          height="0.8"
          key={`${p.x}-${p.y}`}
          style={
            {
              "--i": Math.floor(noise(i + 1) * pixels.length),
              "--dx": `${(noise(i + 7) - 0.5) * 8}px`,
              "--dy": `${(noise(i + 13) - 0.5) * 8}px`,
            } as CSSProperties
          }
        />
      ))}
      <rect className="pixel-icon__spark" x="7.1" y="0.1" width="0.8" height="0.8" />
      <rect className="pixel-icon__spark pixel-icon__spark--late" x="8.1" y="2.1" width="0.8" height="0.8" />
    </svg>
  );
}

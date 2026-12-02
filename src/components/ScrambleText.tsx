import { useEffect, useRef } from "react";

// Types text in with a wave of flickering glyphs at its leading edge, then glitches a few
// characters now and then. The real text is always in the DOM for layout and for screen
// readers; the animated copy sits on top of it and is hidden from assistive tech.
// Writes go straight to the DOM node, so nothing re-renders per frame.

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>?";
const WAVE = 5; // glyphs flickering ahead of the typed text
const FLICKER_MS = 55; // how long one random glyph holds

type ScrambleTextProps = {
  text: string;
  delay?: number;
  charMs?: number;
  glitch?: boolean;
};

function glyph(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return GLYPHS[Math.floor((x - Math.floor(x)) * GLYPHS.length)];
}

export function ScrambleText({ text, delay = 0, charMs = 42, glitch = true }: ScrambleTextProps) {
  const liveRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const live = liveRef.current;

    if (!live) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      live.textContent = text;
      return;
    }

    let frame = 0;
    let glitchTimer: number | undefined;
    const start = performance.now() + delay;

    const scrambled = (from: number, to: number, bucket: number) => {
      let out = "";
      for (let i = from; i < to; i += 1) {
        out += text[i] === " " ? " " : glyph(i * 31 + bucket);
      }
      return out;
    };

    const type = (now: number) => {
      const elapsed = now - start;
      live.classList.add("is-typing");

      if (elapsed < 0) {
        live.textContent = "";
        frame = requestAnimationFrame(type);
        return;
      }

      const head = Math.floor(elapsed / charMs);

      if (head >= text.length) {
        live.textContent = text;
        live.classList.remove("is-typing");
        scheduleGlitch();
        return;
      }

      const bucket = Math.floor(now / FLICKER_MS);
      live.textContent =
        text.slice(0, head) + scrambled(head, Math.min(text.length, head + WAVE), bucket);
      frame = requestAnimationFrame(type);
    };

    // Idle glitch: a few characters swap to random glyphs for a couple of beats.
    const runGlitch = () => {
      if (document.visibilityState !== "visible") {
        scheduleGlitch();
        return;
      }

      const positions = new Set<number>();
      const count = 2 + Math.floor(Math.random() * 3);
      while (positions.size < count) {
        const i = Math.floor(Math.random() * text.length);
        if (text[i] !== " ") {
          positions.add(i);
        }
      }

      const glitchStart = performance.now();
      live.classList.add("is-glitching");

      const step = (now: number) => {
        const t = now - glitchStart;

        if (t > 260) {
          live.textContent = text;
          live.classList.remove("is-glitching");
          scheduleGlitch();
          return;
        }

        const bucket = Math.floor(now / FLICKER_MS);
        live.textContent = Array.from(text, (char, i) =>
          positions.has(i) ? glyph(i * 17 + bucket) : char,
        ).join("");
        frame = requestAnimationFrame(step);
      };

      frame = requestAnimationFrame(step);
    };

    function scheduleGlitch() {
      if (!glitch) {
        return;
      }

      glitchTimer = window.setTimeout(runGlitch, 3500 + Math.random() * 5500);
    }

    frame = requestAnimationFrame(type);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(glitchTimer);
      live.textContent = text;
      live.classList.remove("is-glitching", "is-typing");
    };
  }, [text, delay, charMs, glitch]);

  return (
    <span className="scramble">
      <span className="scramble__ghost">{text}</span>
      <span className="scramble__live" ref={liveRef} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

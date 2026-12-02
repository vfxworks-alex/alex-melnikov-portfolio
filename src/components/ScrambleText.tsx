import { useEffect, useRef } from "react";

// Types text in with a wave of flickering glyphs at its leading edge. The real text is always in the DOM for layout and for screen
// readers; the animated copy sits on top of it and is hidden from assistive tech.
// Writes go straight to the DOM node, so nothing re-renders per frame.

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>?";
const WAVE = 5; // glyphs flickering ahead of the typed text
const FLICKER_MS = 55; // how long one random glyph holds

type ScrambleTextProps = {
  text: string;
  delay?: number;
  charMs?: number;
  // Multi-line text keeps wrapping while it types; single-line text holds one line.
  wrap?: boolean;
};

function glyph(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return GLYPHS[Math.floor((x - Math.floor(x)) * GLYPHS.length)];
}

export function ScrambleText({ text, delay = 0, charMs = 42, wrap = false }: ScrambleTextProps) {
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
      if (!wrap) {
        live.classList.add("is-typing");
      }

      if (elapsed < 0) {
        live.textContent = "";
        frame = requestAnimationFrame(type);
        return;
      }

      const head = Math.floor(elapsed / charMs);

      if (head >= text.length) {
        live.textContent = text;
        live.classList.remove("is-typing");
        return;
      }

      const bucket = Math.floor(now / FLICKER_MS);
      live.textContent =
        text.slice(0, head) + scrambled(head, Math.min(text.length, head + WAVE), bucket);
      frame = requestAnimationFrame(type);
    };

    frame = requestAnimationFrame(type);

    return () => {
      cancelAnimationFrame(frame);
      live.textContent = text;
      live.classList.remove("is-typing");
    };
  }, [text, delay, charMs, wrap]);

  return (
    <span className="scramble">
      <span className="scramble__ghost">{text}</span>
      <span className="scramble__live" ref={liveRef} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

import { useEffect, type RefObject } from "react";

// Reveals [data-reveal] elements inside `rootRef` as they scroll into view by adding
// .is-revealed once. The hidden starting state only applies after this hook marks the root
// with .reveal-armed, so the content stays visible if scripts fail. The motion itself lives
// in styles.css and is skipped under prefers-reduced-motion.
export function useReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;

    if (!root || typeof IntersectionObserver === "undefined") {
      return;
    }

    // On desktop the sidebar scrolls itself; on mobile the page does.
    const scroller = /auto|scroll/.test(window.getComputedStyle(root).overflowY) ? root : null;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: scroller, rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    root.classList.add("reveal-armed");
    root.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [rootRef]);
}

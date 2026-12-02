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

    let observer: IntersectionObserver | undefined;
    let scroller: Element | null | undefined;

    // On desktop the sidebar scrolls itself. On mobile it is display: contents and the page
    // scrolls, so the viewport is the root.
    const findScroller = () => {
      const styles = window.getComputedStyle(root);
      return styles.display !== "contents" && /auto|scroll/.test(styles.overflowY) ? root : null;
    };

    const connect = () => {
      const next = findScroller();

      if (observer && next === scroller) {
        return;
      }

      scroller = next;
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer?.unobserve(entry.target);
            }
          });
        },
        { root: scroller, rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
      );

      root.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((element) => {
        observer?.observe(element);
      });
    };

    root.classList.add("reveal-armed");
    connect();
    window.addEventListener("resize", connect);

    return () => {
      window.removeEventListener("resize", connect);
      observer?.disconnect();
    };
  }, [rootRef]);
}

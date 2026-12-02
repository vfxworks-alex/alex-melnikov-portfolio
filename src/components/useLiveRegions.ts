import { useEffect, type RefObject } from "react";

// Marks [data-live] elements inside `rootRef` with .is-live while they are on screen, so
// looping CSS animations inside them only run when someone can see them.
export function useLiveRegions(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;

    if (!root || typeof IntersectionObserver === "undefined") {
      root?.querySelectorAll("[data-live]").forEach((element) => element.classList.add("is-live"));
      return;
    }

    let observer: IntersectionObserver | undefined;
    let scroller: Element | null | undefined;

    const connect = () => {
      const styles = window.getComputedStyle(root);
      const next = styles.display !== "contents" && /auto|scroll/.test(styles.overflowY) ? root : null;

      if (observer && next === scroller) {
        return;
      }

      scroller = next;
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => entry.target.classList.toggle("is-live", entry.isIntersecting));
        },
        { root: scroller },
      );
      root.querySelectorAll("[data-live]").forEach((element) => observer?.observe(element));
    };

    connect();
    window.addEventListener("resize", connect);

    return () => {
      window.removeEventListener("resize", connect);
      observer?.disconnect();
    };
  }, [rootRef]);
}

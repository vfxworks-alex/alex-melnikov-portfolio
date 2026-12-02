import { useEffect } from "react";

// On desktop the profile column and the work grid scroll on their own. This links them by
// progress: whichever one the visitor is scrolling drives the other, so both reach the top
// and the bottom together. The driver is the panel last touched by wheel, touch, pointer or
// keyboard, so the follower's own scroll events never feed back. On phones the page
// scrolls as one column (the panels do not overflow), and there is nothing to link.
export function useLinkedScroll(leftSelector: string, rightSelector: string) {
  useEffect(() => {
    const left = document.querySelector<HTMLElement>(leftSelector);
    const right = document.querySelector<HTMLElement>(rightSelector);
    if (!left || !right) return;

    let driver: HTMLElement | null = null;
    const scrollable = (el: HTMLElement) =>
      el.scrollHeight - el.clientHeight > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY);

    const follow = (from: HTMLElement, to: HTMLElement) => {
      if (driver !== from || !scrollable(from) || !scrollable(to)) return;
      const progress = from.scrollTop / (from.scrollHeight - from.clientHeight);
      const top = progress * (to.scrollHeight - to.clientHeight);
      if (Math.abs(to.scrollTop - top) >= 0.5) to.scrollTo({ top, behavior: "instant" });
    };

    const onLeft = () => follow(left, right);
    const onRight = () => follow(right, left);
    const takeLeft = () => {
      driver = left;
    };
    const takeRight = () => {
      driver = right;
    };
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

    left.addEventListener("scroll", onLeft, { passive: true });
    right.addEventListener("scroll", onRight, { passive: true });
    inputs.forEach((type) => {
      left.addEventListener(type, takeLeft, { passive: true });
      right.addEventListener(type, takeRight, { passive: true });
    });

    return () => {
      left.removeEventListener("scroll", onLeft);
      right.removeEventListener("scroll", onRight);
      inputs.forEach((type) => {
        left.removeEventListener(type, takeLeft);
        right.removeEventListener(type, takeRight);
      });
    };
  }, [leftSelector, rightSelector]);
}

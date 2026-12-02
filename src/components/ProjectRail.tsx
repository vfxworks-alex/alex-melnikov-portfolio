import { useEffect, useRef, type RefObject } from "react";
import { thumbFor, type Project } from "../data/projects";

type ProjectRailProps = {
  projects: Project[];
  activeProject: Project;
  overlayRef: RefObject<HTMLDivElement | null>;
  onSelectProject: (project: Project, direction: number) => void;
};

const MAGNIFY_RADIUS = 220; // px from the pointer where cards stop growing
const EASE = 0.14; // share of the remaining distance the rail covers each frame

// The project rail in the viewer's top bar.
// - A mouse wheel scrolls it sideways with eased momentum; trackpads keep native scrolling.
// - A mouse can drag it, with a flick carrying on after release.
// - Cards near the pointer grow like a dock; the card itself stays put and its face scales.
// - The active card shows the playing video's progress along its bottom edge.
export function ProjectRail({ projects, activeProject, overlayRef, onSelectProject }: ProjectRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const target = useRef(0);
  const frame = useRef(0);
  const activeIndex = projects.findIndex((project) => project.id === activeProject.id);

  // Eased scrolling toward target.current.
  const glide = () => {
    const rail = railRef.current;

    if (!rail) {
      return;
    }

    const step = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      target.current = Math.max(0, Math.min(max, target.current));
      const distance = target.current - rail.scrollLeft;

      if (Math.abs(distance) < 0.5) {
        rail.scrollLeft = target.current;
        frame.current = 0;
        return;
      }

      rail.scrollLeft += distance * EASE;
      frame.current = requestAnimationFrame(step);
    };

    if (!frame.current) {
      frame.current = requestAnimationFrame(step);
    }
  };

  // Wheel, drag and dock magnification.
  useEffect(() => {
    const rail = railRef.current;

    if (!rail) {
      return;
    }

    const cards = () => Array.from(rail.querySelectorAll<HTMLElement>(".rail-card"));
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pointerX: number | null = null;
    let magnifyFrame = 0;

    const magnify = () => {
      magnifyFrame = 0;
      cards().forEach((card) => {
        if (pointerX === null) {
          card.style.setProperty("--mag", "0");
          return;
        }

        const rect = card.getBoundingClientRect();
        const distance = Math.abs(pointerX - (rect.left + rect.width / 2));
        const t = Math.max(0, 1 - distance / MAGNIFY_RADIUS);
        card.style.setProperty("--mag", (t * t * (3 - 2 * t)).toFixed(3));
      });
    };

    const requestMagnify = () => {
      if (!magnifyFrame) {
        magnifyFrame = requestAnimationFrame(magnify);
      }
    };

    const onWheel = (event: WheelEvent) => {
      // Let trackpad sideways swipes scroll natively; turn vertical wheel turns sideways.
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        target.current = rail.scrollLeft;
        return;
      }

      event.preventDefault();

      if (!frame.current) {
        target.current = rail.scrollLeft;
      }

      target.current += event.deltaY * (event.deltaMode === 1 ? 40 : 1);
      glide();
    };

    // Mouse drag with a flick.
    let dragStartX = 0;
    let dragStartScroll = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let dragging = false;
    let moved = false;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) {
        return;
      }

      dragging = true;
      moved = false;
      dragStartX = lastX = event.clientX;
      dragStartScroll = rail.scrollLeft;
      lastTime = performance.now();
      velocity = 0;
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && finePointer && !reducedMotion) {
        pointerX = event.clientX;
        requestMagnify();
      }

      if (!dragging) {
        return;
      }

      const dx = event.clientX - dragStartX;

      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        rail.classList.add("is-dragging");
        rail.setPointerCapture(event.pointerId);
      }

      if (moved) {
        const now = performance.now();
        velocity = (event.clientX - lastX) / Math.max(1, now - lastTime);
        lastX = event.clientX;
        lastTime = now;
        rail.scrollLeft = dragStartScroll - dx;
        target.current = rail.scrollLeft;
        requestMagnify();
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) {
        return;
      }

      dragging = false;

      if (moved) {
        rail.classList.remove("is-dragging");
        rail.releasePointerCapture?.(event.pointerId);
        target.current = rail.scrollLeft - velocity * 320;
        glide();
      }
    };

    // A drag must not also count as a click on the card under the pointer.
    const onClickCapture = (event: MouseEvent) => {
      if (moved) {
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      }
    };

    const onPointerLeave = () => {
      pointerX = null;
      requestMagnify();
    };

    rail.addEventListener("wheel", onWheel, { passive: false });
    rail.addEventListener("pointerdown", onPointerDown);
    rail.addEventListener("pointermove", onPointerMove);
    rail.addEventListener("pointerup", onPointerUp);
    rail.addEventListener("pointercancel", onPointerUp);
    rail.addEventListener("pointerleave", onPointerLeave);
    rail.addEventListener("click", onClickCapture, true);
    rail.addEventListener("scroll", requestMagnify, { passive: true });

    return () => {
      rail.removeEventListener("wheel", onWheel);
      rail.removeEventListener("pointerdown", onPointerDown);
      rail.removeEventListener("pointermove", onPointerMove);
      rail.removeEventListener("pointerup", onPointerUp);
      rail.removeEventListener("pointercancel", onPointerUp);
      rail.removeEventListener("pointerleave", onPointerLeave);
      rail.removeEventListener("click", onClickCapture, true);
      rail.removeEventListener("scroll", requestMagnify);
      cancelAnimationFrame(frame.current);
      cancelAnimationFrame(magnifyFrame);
      frame.current = 0;
    };
  }, []);

  // Glide the active card to the centre; jump there on first open.
  const firstCentre = useRef(true);
  useEffect(() => {
    const rail = railRef.current;
    const card = rail?.children[activeIndex] as HTMLElement | undefined;

    if (!rail || !card) {
      return;
    }

    target.current = card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2;

    if (firstCentre.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      firstCentre.current = false;
      rail.scrollLeft = target.current;
      return;
    }

    glide();
  }, [activeIndex]);

  // Video progress on the active card.
  useEffect(() => {
    const rail = railRef.current;
    const card = rail?.children[activeIndex] as HTMLElement | undefined;
    let raf = 0;

    const tick = () => {
      const video = overlayRef.current?.querySelector<HTMLVideoElement>(".project-still video");
      const progress = video && video.duration ? video.currentTime / video.duration : 0;
      card?.style.setProperty("--progress", progress.toFixed(4));
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      card?.style.setProperty("--progress", "0");
    };
  }, [activeIndex, overlayRef]);

  return (
    <nav className="project-rail" aria-label="Projects">
      <div className="project-rail__track" ref={railRef}>
        {projects.map((project, index) => {
          const isActive = index === activeIndex;

          return (
            <button
              className="rail-card"
              type="button"
              aria-label={`Open project: ${project.title}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => onSelectProject(project, Math.sign(index - activeIndex) || 1)}
              style={{ "--n": index } as React.CSSProperties}
              key={project.id}
            >
              <span className="rail-card__face">
                <img src={thumbFor(project)} alt="" draggable="false" width="160" height="100" decoding="async" />
                <span className="rail-card__title">{project.title}</span>
                <span className="rail-card__progress" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

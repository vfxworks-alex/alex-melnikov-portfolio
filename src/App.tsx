import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Sidebar } from "./components/Sidebar";
import { ThemeToggle } from "./components/ThemeToggle";
import { WorkGrid } from "./components/WorkGrid";
import { projects } from "./data/projects";
import type { Project } from "./data/projects";
import { useLinkedScroll } from "./components/useLinkedScroll";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

const HERO = "project-hero";

function cardMedia(projectId: string) {
  return document.querySelector<HTMLElement>(`[data-project-id="${projectId}"] .project-media`);
}

// Opening and closing a project morph the grid card into the player and back with the
// View Transitions API. Browsers without it, and visitors who prefer reduced motion, get
// the plain state change.
function withViewTransition(update: () => void, before?: () => void, after?: () => void) {
  const doc = document as ViewTransitionDocument;

  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    after?.();
    return;
  }

  before?.();
  const transition = doc.startViewTransition(update);
  // A transition can be skipped (the viewport resized, another one started); the update
  // still runs, so the rejection is expected and only the clean-up matters.
  transition.ready.catch(() => {});
  transition.finished.catch(() => {}).finally(() => after?.());
}

// The project viewer is its own chunk: it loads while the browser is idle after the first
// paint (or on the first card hover), and opening a project waits for it only if it has not
// arrived yet.
type OverlayModule = typeof import("./components/ProjectOverlay");
let overlayModule: OverlayModule | null = null;
let overlayLoading: Promise<OverlayModule> | null = null;
const loadOverlay = () =>
  (overlayLoading ??= import("./components/ProjectOverlay").then((module) => (overlayModule = module)));

export default function App() {
  useLinkedScroll(".sidebar", ".work-panel");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [direction, setDirection] = useState(0);
  const selectedRef = useRef<Project | null>(null);
  selectedRef.current = selectedProject;

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1200));
    idle(() => void loadOverlay());
    const panel = document.querySelector(".work-panel");
    const early = () => void loadOverlay();
    panel?.addEventListener("pointerover", early, { once: true, passive: true });
    return () => panel?.removeEventListener("pointerover", early);
  }, []);

  const openProject = useCallback(async (project: Project) => {
    if (!overlayModule) await loadOverlay();
    const media = cardMedia(project.id);

    withViewTransition(
      () => {
        flushSync(() => {
          setDirection(0);
          setSelectedProject(project);
        });
        // Only one element may carry the name in each captured state.
        if (media) media.style.viewTransitionName = "";
      },
      () => {
        if (media) media.style.viewTransitionName = HERO;
      },
    );
  }, []);

  const switchProject = useCallback((project: Project, nextDirection: number) => {
    setDirection(nextDirection);
    setSelectedProject(project);
  }, []);

  const closeProject = useCallback(() => {
    const current = selectedRef.current;
    let media: HTMLElement | null = null;

    withViewTransition(
      () => {
        flushSync(() => setSelectedProject(null));
        media = current ? cardMedia(current.id) : null;
        if (media) {
          // Bring the card back into view only if the visitor moved on to one that is off
          // screen: above or below, or (in the phone swipe row) off to the side.
          const rect = media.getBoundingClientRect();
          const offVertically = rect.bottom < 0 || rect.top > window.innerHeight;
          const offSideways = rect.right < 0 || rect.left > window.innerWidth;
          if (offVertically || offSideways) {
            // Instant, so the card is in place when the closing morph captures it.
            media.scrollIntoView({
              behavior: "instant",
              block: offVertically ? "center" : "nearest",
              inline: offSideways ? "start" : "nearest",
            });
          }
          media.style.viewTransitionName = HERO;
        }
      },
      undefined,
      () => {
        if (media) media.style.viewTransitionName = "";
      },
    );
  }, []);

  const selectedProjectIndex = selectedProject
    ? projects.findIndex((project) => project.id === selectedProject.id)
    : -1;
  const previousProject =
    selectedProjectIndex >= 0
      ? projects[(selectedProjectIndex - 1 + projects.length) % projects.length]
      : null;
  const nextProject =
    selectedProjectIndex >= 0 ? projects[(selectedProjectIndex + 1) % projects.length] : null;

  return (
    <div
      className="app-shell"
      inert={selectedProject ? true : undefined}
      aria-hidden={selectedProject ? true : undefined}
    >
      <ThemeToggle />
      <Sidebar />
      <WorkGrid
        projects={projects}
        selectedProjectId={selectedProject?.id}
        onSelectProject={openProject}
      />
      {selectedProject && previousProject && nextProject && overlayModule ? (
        <overlayModule.ProjectOverlay
          project={selectedProject}
          projects={projects}
          previousProject={previousProject}
          nextProject={nextProject}
          direction={direction}
          onSelectProject={switchProject}
          onClose={closeProject}
        />
      ) : null}
    </div>
  );
}

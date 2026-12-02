import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ProjectOverlay } from "./components/ProjectOverlay";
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
  doc.startViewTransition(update).finished.finally(() => after?.());
}

export default function App() {
  useLinkedScroll(".sidebar", ".work-panel");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [direction, setDirection] = useState(0);
  const selectedRef = useRef<Project | null>(null);
  selectedRef.current = selectedProject;

  const openProject = useCallback((project: Project) => {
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
          // Bring the card back into view only if the visitor moved on to one that is off screen.
          const rect = media.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) {
            media.scrollIntoView({ block: "center" });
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
      {selectedProject && previousProject && nextProject ? (
        <ProjectOverlay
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

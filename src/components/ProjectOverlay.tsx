import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { thumbFor, type Project } from "../data/projects";
import { PixelBorder } from "./PixelBorder";
import { ProjectRail } from "./ProjectRail";
import { ScrambleText } from "./ScrambleText";

type ProjectOverlayProps = {
  project: Project;
  projects: Project[];
  previousProject: Project;
  nextProject: Project;
  direction: number;
  onSelectProject: (project: Project, direction: number) => void;
  onClose: () => void;
};

// The player switches instantly: the poster shows at once under a loading skeleton and the
// video fades in when it starts playing. Each project mounts its own player (keyed by id),
// so the previous download stops as soon as the visitor moves on.
function ProjectMedia({ project, entering }: { project: Project; entering: boolean }) {
  const [ready, setReady] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const aspect = project.videoAspect ?? "wide";
  const state = ready ? (buffering ? " is-ready is-buffering" : " is-ready") : " is-loading";

  return (
    <div
      className={`project-still project-still--${aspect}-video${state}${entering ? " project-still--enter" : ""}`}
      style={project.mediaRatio ? ({ "--media-ratio": project.mediaRatio } as CSSProperties) : undefined}
      aria-busy={!ready || buffering}
    >
      <img className="project-still__poster" src={project.poster} alt="" decoding="async" />
      {project.previewVideo ? (
        <video
          autoPlay
          muted
          playsInline
          loop
          controls
          preload="auto"
          poster={project.poster}
          src={project.fullVideo ?? project.previewVideo}
          aria-label={`${project.title} full video`}
          onCanPlay={() => setReady(true)}
          onPlaying={() => {
            setReady(true);
            setBuffering(false);
          }}
          onWaiting={() => setBuffering(true)}
        />
      ) : null}
      <span className="ball-loader" aria-hidden="true">
        <span className="ball-loader__ball" />
        <span className="ball-loader__shadow" />
      </span>
      <span className="visually-hidden" aria-live="polite">
        {ready && !buffering ? "" : "Loading video"}
      </span>
    </div>
  );
}

function NavButton({
  side,
  project,
  onClick,
}: {
  side: "previous" | "next";
  project: Project;
  onClick: () => void;
}) {
  return (
    <button
      className={`project-overlay__nav project-overlay__nav--${side}`}
      type="button"
      aria-label={`${side === "previous" ? "Previous" : "Next"} project: ${project.title}`}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={side === "previous" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
      </svg>
      <span className="nav-peek" aria-hidden="true">
        <img src={thumbFor(project)} alt="" width="160" height="100" decoding="async" />
        <span>{project.title}</span>
      </span>
      <PixelBorder />
    </button>
  );
}

export function ProjectOverlay({
  project,
  projects,
  previousProject,
  nextProject,
  direction,
  onSelectProject,
  onClose,
}: ProjectOverlayProps) {
  const titleId = useId();
  const descriptionId = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const openedWith = useRef(project.id);
  const hasSwitched = project.id !== openedWith.current;

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedElement?.focus({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    const handleNavigationKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLVideoElement) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onSelectProject(previousProject, -1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        onSelectProject(nextProject, 1);
      }
    };

    window.addEventListener("keydown", handleNavigationKeyDown);

    return () => window.removeEventListener("keydown", handleNavigationKeyDown);
  }, [nextProject, onSelectProject, previousProject]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [project.id]);

  return createPortal(
    <div
      className="project-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      ref={overlayRef}
      style={{ "--dir": direction } as CSSProperties}
      onClick={(event) => {
        // A click on the empty backdrop (not the media, text, rail or controls) closes it.
        const target = event.target as Element;
        if (!target.closest(".project-still, .project-overlay__text, .project-overlay__bar, .project-overlay__nav")) {
          onClose();
        }
      }}
    >
      <header className="project-overlay__bar">
        <ProjectRail
          projects={projects}
          activeProject={project}
          overlayRef={overlayRef}
          onSelectProject={onSelectProject}
        />
        <button
          className="project-overlay__close"
          type="button"
          aria-label="Close project"
          onClick={onClose}
          ref={closeButtonRef}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5 19 19M19 5 5 19" />
          </svg>
          <PixelBorder />
        </button>
      </header>

      <NavButton side="previous" project={previousProject} onClick={() => onSelectProject(previousProject, -1)} />
      <NavButton side="next" project={nextProject} onClick={() => onSelectProject(nextProject, 1)} />

      <div className="project-overlay__scroller" ref={scrollerRef}>
        <article className="project-overlay__content">
          <ProjectMedia project={project} entering={hasSwitched} key={project.id} />

          <div className="project-overlay__text" key={`text-${project.id}`}>
            <header className="project-overlay__header">
              <p className="eyebrow">{project.category}</p>
              <h2 id={titleId}>
                <ScrambleText text={project.title} charMs={18} delay={hasSwitched ? 60 : 280} wrap />
              </h2>
              <p className="project-lede" id={descriptionId}>
                {project.description}
              </p>

              <dl className="project-meta">
                <div>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </div>
                <div>
                  <dt>Tools</dt>
                  <dd>{project.tools.join(", ")}</dd>
                </div>
              </dl>
            </header>

            {project.credit ? <p className="project-credit">{project.credit}</p> : null}
          </div>
        </article>
      </div>
    </div>,
    document.body,
  );
}

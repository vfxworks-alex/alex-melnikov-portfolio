import { useEffect, useRef, useState, type CSSProperties } from "react";
import { smallPosterFor, type Project } from "../data/projects";
import { registerPreview } from "./previewPlayback";

// Rendered width of each card size, so the browser picks the small poster where it fits.
// On phones the cards sit in a swipe row and are at most about 20rem wide (see styles.css).
const POSTER_SIZES: Record<Project["size"], string> = {
  standard: "(max-width: 780px) 15rem, 24vw",
  tall: "(max-width: 780px) 11.25rem, 24vw",
  wide: "(max-width: 780px) 20rem, 48vw",
  full: "(max-width: 780px) 20rem, 72vw",
};

type ProjectCardProps = {
  project: Project;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
};

export function ProjectCard({ project, index, isSelected, onSelect }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [posterReady, setPosterReady] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    const grid = card?.parentElement;

    if (!card || !grid || typeof ResizeObserver === "undefined") {
      return;
    }

    const updateGridSpan = () => {
      const gridStyles = window.getComputedStyle(grid);
      const rowHeight = Number.parseFloat(gridStyles.gridAutoRows);
      const rowGap = Number.parseFloat(gridStyles.rowGap);

      if (!rowHeight || Number.isNaN(rowGap)) {
        return;
      }

      const span = Math.ceil((card.offsetHeight + rowGap) / (rowHeight + rowGap));
      card.style.gridRowEnd = `span ${span}`;
    };

    const resizeObserver = new ResizeObserver(updateGridSpan);
    resizeObserver.observe(card);
    updateGridSpan();

    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    const video = videoRef.current;
    const src = project.previewVideo;

    if (!card || !video || !src) {
      return;
    }

    return registerPreview(card, video, src);
  }, [project.previewVideo]);

  return (
    <article
      ref={cardRef}
      data-project-id={project.id}
      className={`project-card project-card--size-${project.size} project-card--aspect-${project.videoAspect ?? "square"}${project.tabletLate ? " project-card--tablet-late" : ""}${isSelected ? " is-selected" : ""}`}
      // The ratio sits on the card, not the media, so the phone swipe row can size the card from it.
      style={{
        animationDelay: `${index * 70}ms`,
        ...(project.mediaRatio ? ({ "--media-ratio": project.mediaRatio } as CSSProperties) : null),
      }}
    >
      <button
        type="button"
        className="project-button"
        aria-label={`Open ${project.title} project details`}
        aria-pressed={isSelected}
        onClick={onSelect}
      >
        <div className={`project-media${posterReady ? "" : " is-waiting"}`}>
          <img
            className="project-poster"
            src={project.poster}
            srcSet={`${smallPosterFor(project)} 640w, ${project.poster} 1280w`}
            sizes={POSTER_SIZES[project.size]}
            alt=""
            loading={index < 4 ? "eager" : "lazy"}
            fetchPriority={index < 2 ? "high" : undefined}
            decoding="async"
            onLoad={() => setPosterReady(true)}
            onError={() => setPosterReady(true)}
          />
          <span className="ball-loader" aria-hidden="true">
            <span className="ball-loader__ball" />
            <span className="ball-loader__shadow" />
          </span>
          {project.previewVideo ? (
            <video
              ref={videoRef}
              muted
              playsInline
              loop
              preload="none"
              aria-label={`${project.title} motion preview`}
            />
          ) : (
            <span className="motion-placeholder" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
          <span className="media-sheen" aria-hidden="true" />
          <div className="project-caption">
            <span>{project.title}</span>
            <span>{project.category}</span>
          </div>
        </div>
      </button>
    </article>
  );
}

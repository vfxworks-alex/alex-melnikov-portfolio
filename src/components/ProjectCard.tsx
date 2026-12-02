import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "../data/projects";
import { registerPreview } from "./previewPlayback";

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
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <button
        type="button"
        className="project-button"
        aria-label={`Open ${project.title} project details`}
        aria-pressed={isSelected}
        onClick={onSelect}
      >
        <div
          className={`project-media${posterReady ? "" : " is-waiting"}`}
          style={project.mediaRatio ? ({ "--media-ratio": project.mediaRatio } as CSSProperties) : undefined}
        >
          <img
            className="project-poster"
            src={project.poster}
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
              preload="auto"
              poster={project.poster}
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

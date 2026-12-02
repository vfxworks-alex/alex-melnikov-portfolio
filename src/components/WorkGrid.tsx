import type { Project } from "../data/projects";
import { ProjectCard } from "./ProjectCard";

type WorkGridProps = {
  projects: Project[];
  selectedProjectId?: string;
  onSelectProject: (project: Project) => void;
};

// On desktop and tablet the works fill a grid beside the profile. On phones the same cards
// become one row you swipe sideways (styles.css), under a heading shown only there, so the
// profile sections below are a short scroll away.
export function WorkGrid({ projects, selectedProjectId, onSelectProject }: WorkGridProps) {
  return (
    <main className="work-panel" id="work">
      <h2 className="work-heading" id="work-title">
        <span>Work</span>
        <span className="work-heading__count">{projects.length}</span>
      </h2>
      <section className="masonry-grid" aria-labelledby="work-title">
        {projects.map((project, index) => (
          <ProjectCard
            project={project}
            index={index}
            isSelected={selectedProjectId === project.id}
            onSelect={() => onSelectProject(project)}
            key={project.id}
          />
        ))}
      </section>
    </main>
  );
}

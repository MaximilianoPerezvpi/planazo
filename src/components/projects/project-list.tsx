import { ProjectCard } from "@/components/projects/project-card";
import { ProjectsEmptyState } from "@/components/projects/projects-empty-state";
import type { Project } from "@/types/database.types";

export function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return <ProjectsEmptyState />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}

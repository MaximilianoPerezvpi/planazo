import type { Metadata } from "next";
import { getProjects } from "@/server/queries/projects";
import { PageHeader } from "@/components/shared/page-header";
import { ProjectList } from "@/components/projects/project-list";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";

export const metadata: Metadata = { title: "Proyectos" };

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Proyectos"
        description="Creá, editá, archivá y eliminá tus proyectos."
      >
        {projects.length > 0 && <CreateProjectDialog />}
      </PageHeader>

      <ProjectList projects={projects} />
    </div>
  );
}

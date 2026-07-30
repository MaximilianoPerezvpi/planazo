import type { Metadata } from "next";
import { FolderKanban, CheckCircle2, Archive } from "lucide-react";

import { getProfile } from "@/server/queries/user";
import { getProjectStats } from "@/server/queries/projects";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectsEmptyState } from "@/components/projects/projects-empty-state";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [profile, stats] = await Promise.all([
    getProfile(),
    getProjectStats(),
  ]);

  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <div className="space-y-8">
      <PageHeader
        title={firstName ? `Hola, ${firstName}` : "Hola"}
        description="Un resumen rápido de tus proyectos."
      >
        <CreateProjectDialog />
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total" value={stats.total} icon={FolderKanban} />
        <StatCard label="Activos" value={stats.active} icon={CheckCircle2} />
        <StatCard label="Archivados" value={stats.archived} icon={Archive} />
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">
          Proyectos recientes
        </h2>
        {stats.total === 0 ? (
          <ProjectsEmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[stats.latest]
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
          </div>
        )}
      </section>
    </div>
  );
}

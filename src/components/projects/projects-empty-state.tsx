import { FolderPlus } from "lucide-react";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";

export function ProjectsEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <FolderPlus className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold">Todavía no hay proyectos</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Creá tu primer proyecto para ver cómo funcionan las Server Actions, la
        validación y el RLS de punta a punta.
      </p>
      <div className="mt-6">
        <CreateProjectDialog />
      </div>
    </div>
  );
}

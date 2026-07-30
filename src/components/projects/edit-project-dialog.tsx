"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ProjectForm } from "@/components/projects/project-form";
import { updateProject } from "@/server/actions/projects";
import type { Project } from "@/types/database.types";
import type { ActionState } from "@/server/actions/types";

interface EditProjectDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProjectDialog({
  project,
  open,
  onOpenChange,
}: EditProjectDialogProps) {
  const boundUpdate = (prev: ActionState, formData: FormData) =>
    updateProject(project.id, prev, formData);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar proyecto</DialogTitle>
          <DialogDescription>Actualizá los datos del proyecto.</DialogDescription>
        </DialogHeader>
        <ProjectForm
          action={boundUpdate}
          defaultValues={{
            name: project.name,
            description: project.description ?? "",
          }}
          submitLabel="Guardar cambios"
          pendingLabel="Guardando…"
          successMessage="Cambios guardados."
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

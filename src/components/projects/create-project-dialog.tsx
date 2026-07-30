"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProjectForm } from "@/components/projects/project-form";
import { createProject } from "@/server/actions/projects";

export function CreateProjectDialog({
  triggerVariant = "default",
}: {
  triggerVariant?: "default" | "outline";
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant}>
          <Plus className="h-4 w-4" />
          Nuevo proyecto
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear proyecto</DialogTitle>
          <DialogDescription>
            Dale un nombre y una descripción. Podés editarlo después.
          </DialogDescription>
        </DialogHeader>
        <ProjectForm
          action={createProject}
          submitLabel="Crear proyecto"
          pendingLabel="Creando…"
          successMessage="Proyecto creado."
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

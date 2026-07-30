"use client";

import * as React from "react";
import {
  MoreVertical,
  Pencil,
  Trash2,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import { toast } from "sonner";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { EditProjectDialog } from "@/components/projects/edit-project-dialog";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { toggleProjectStatus } from "@/server/actions/projects";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/types/database.types";

export function ProjectCard({ project }: { project: Project }) {
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const isArchived = project.status === "archived";

  function onToggleStatus() {
    startTransition(async () => {
      const next = isArchived ? "active" : "archived";
      const result = await toggleProjectStatus(project.id, next);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(isArchived ? "Proyecto restaurado." : "Proyecto archivado.");
    });
  }

  return (
    <>
      <Card
        className="group relative flex flex-col transition-colors hover:border-primary/40 data-[archived=true]:opacity-70"
        data-archived={isArchived}
      >
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle className="truncate text-base">
                  {project.name}
                </CardTitle>
                {isArchived && <Badge variant="secondary">Archivado</Badge>}
                {!isArchived && <Badge variant="success">Activo</Badge>}
              </div>
              <CardDescription className="text-xs">
                Creado el {formatDate(project.created_at)}
              </CardDescription>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  aria-label="Acciones del proyecto"
                  disabled={isPending}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onToggleStatus}>
                  {isArchived ? (
                    <>
                      <ArchiveRestore className="h-4 w-4" />
                      Restaurar
                    </>
                  ) : (
                    <>
                      <Archive className="h-4 w-4" />
                      Archivar
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        {project.description && (
          <CardContent className="pt-0">
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {project.description}
            </p>
          </CardContent>
        )}
      </Card>

      <EditProjectDialog
        project={project}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteProjectDialog
        projectId={project.id}
        projectName={project.name}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}

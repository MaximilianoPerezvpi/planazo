"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/server/queries/user";
import { projectSchema } from "@/lib/validations/project";
import { routes } from "@/lib/constants";
import type { ActionState } from "@/server/actions/types";
import type { ProjectStatus } from "@/types/database.types";

function revalidate() {
  revalidatePath(routes.projects);
  revalidatePath(routes.dashboard);
}

/** Crea un proyecto para el usuario actual. */
export async function createProject(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    name: parsed.data.name,
    description: parsed.data.description || null,
  });

  if (error) {
    return { error: "No pudimos crear el proyecto. Probá de nuevo." };
  }

  revalidate();
  return { success: true };
}

/** Edita un proyecto existente. */
export async function updateProject(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();

  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
    })
    .eq("id", id);

  if (error) {
    return { error: "No pudimos guardar los cambios." };
  }

  revalidate();
  return { success: true };
}

/** Cambia el estado active <-> archived. */
export async function toggleProjectStatus(id: string, next: ProjectStatus) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update({ status: next })
    .eq("id", id);

  if (error) return { error: "No pudimos actualizar el estado." };
  revalidate();
  return { success: true };
}

/** Elimina un proyecto. */
export async function deleteProject(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) return { error: "No pudimos eliminar el proyecto." };
  revalidate();
  return { success: true };
}

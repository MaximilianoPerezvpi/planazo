import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/server/queries/user";
import type { Project } from "@/types/database.types";

/** Todos los proyectos del usuario actual (RLS filtra por user_id). */
export async function getProjects(): Promise<Project[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Un proyecto puntual del usuario. */
export async function getProject(id: string): Promise<Project | null> {
  await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  return data;
}

/** Métricas para las cards del dashboard. */
export async function getProjectStats() {
  const projects = await getProjects();
  return {
    total: projects.length,
    active: projects.filter((p) => p.status === "active").length,
    archived: projects.filter((p) => p.status === "archived").length,
    latest: projects[0] ?? null,
  };
}

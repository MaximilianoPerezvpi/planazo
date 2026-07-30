import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { routes } from "@/lib/constants";
import type { Profile } from "@/types/database.types";

/**
 * Usuario autenticado (o null). Cacheado por request con React.cache
 * para no repetir la llamada en el mismo render.
 */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** Igual que getUser pero redirige a /login si no hay sesión. */
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect(routes.login);
  return user;
}

/** Perfil del usuario actual. */
export async function getProfile(): Promise<Profile | null> {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data;
}

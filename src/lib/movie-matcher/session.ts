import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { User } from "@supabase/supabase-js";

/**
 * Garantiza una sesión de Supabase. Si no hay usuario, inicia sesión de forma
 * ANÓNIMA (los amigos entran con un apodo, sin registrarse).
 *
 * Requiere: Supabase Dashboard -> Authentication -> Providers -> Anonymous = ON.
 */
export async function ensureSession(
  supabase: SupabaseClient<Database>,
): Promise<User> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) return user;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    throw new Error(
      error?.message ??
        "No se pudo iniciar sesión anónima. Activá el proveedor 'Anonymous' en Supabase.",
    );
  }
  return data.user;
}

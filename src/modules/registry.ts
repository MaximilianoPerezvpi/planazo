import "server-only";
import type { ModuleAdapter } from "@/core/module";
import { moviesAdapter } from "./movies/adapter";
import { tvAdapter } from "./tv/adapter";

/**
 * Registry de módulos (lado servidor). Agregar un módulo = una línea acá + su
 * adapter. El Core resuelve el adapter por el `module` de la sala y jamás
 * importa un módulo concreto directamente.
 */
const adapters = new Map<string, ModuleAdapter>([
  [moviesAdapter.id, moviesAdapter],
  [tvAdapter.id, tvAdapter],
]);

export function getAdapter(moduleId: string): ModuleAdapter | null {
  return adapters.get(moduleId) ?? null;
}

export function listModuleIds(): string[] {
  return [...adapters.keys()];
}

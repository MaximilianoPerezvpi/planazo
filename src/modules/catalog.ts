import type { ModuleMeta } from "@/core/module";

/**
 * Catálogo client-safe de módulos, para el selector "¿Qué hacemos hoy?" de la
 * Home. Los `enabled: false` se muestran como "próximamente".
 *
 * OJO: esto NO ejecuta lógica de servidor. La disponibilidad real (API
 * configurada) la valida el adapter en el registry.
 */
export const MODULE_CATALOG: ModuleMeta[] = [
  { id: "movies", label: "Películas", emoji: "🍿", enabled: true, tagline: "¿Qué miramos?" },
  { id: "tv", label: "Series", emoji: "📺", enabled: true, tagline: "¿Qué maratoneamos?" },
  { id: "food", label: "Comer", emoji: "🍔", enabled: false },
  { id: "cafes", label: "Cafeterías", emoji: "☕", enabled: false },
  { id: "bars", label: "Bares", emoji: "🍺", enabled: false },
  { id: "activities", label: "Actividades", emoji: "🎯", enabled: false },
  { id: "events", label: "Eventos", emoji: "🎤", enabled: false },
  { id: "concerts", label: "Conciertos", emoji: "🎵", enabled: false },
  { id: "surprise", label: "Sorpréndenos", emoji: "✨", enabled: false },
];

export function getModuleMeta(id: string): ModuleMeta | undefined {
  return MODULE_CATALOG.find((m) => m.id === id);
}

export const enabledModules = () => MODULE_CATALOG.filter((m) => m.enabled);

/**
 * Conversión entre el id genérico del Core ("tmdb:603") y el id numérico de
 * TMDB (603). Client-safe: lo usan tanto el adapter (servidor) como la UI.
 */
export const MOVIES_ID_PREFIX = "tmdb:";

export function itemIdFromTmdbId(tmdbId: number): string {
  return `${MOVIES_ID_PREFIX}${tmdbId}`;
}

export function tmdbIdFromItemId(itemId: string): number {
  return Number(
    itemId.startsWith(MOVIES_ID_PREFIX)
      ? itemId.slice(MOVIES_ID_PREFIX.length)
      : itemId,
  );
}

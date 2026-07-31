/** Conversión entre el id genérico del Core ("tv:1399") y el id de TMDB. */
export const TV_ID_PREFIX = "tv:";

export function itemIdFromTvId(tvId: number): string {
  return `${TV_ID_PREFIX}${tvId}`;
}

export function tvIdFromItemId(itemId: string): number {
  return Number(
    itemId.startsWith(TV_ID_PREFIX) ? itemId.slice(TV_ID_PREFIX.length) : itemId,
  );
}

/**
 * Vibración táctil sutil como feedback (Android; en iOS Safari es no-op).
 * Progressive enhancement: si no está disponible, no pasa nada.
 */
export function haptic(pattern: number | number[] = 10) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* ignorar */
  }
}

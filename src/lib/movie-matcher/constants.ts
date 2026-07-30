/** Constantes y helpers de Movie Matcher (compartidos cliente/servidor). */

/** Caracteres sin ambigüedad (sin 0/O, 1/I) para los códigos de sala. */
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Genera un código de sala corto y fácil de dictar (ej: "K7QMX"). */
export function generateRoomCode(length = 5): string {
  let out = "";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Emojis para representar a cada participante. */
export const MEMBER_EMOJIS = [
  "🍿",
  "🎬",
  "🎥",
  "🦄",
  "🐙",
  "🦊",
  "🐼",
  "🐸",
  "👽",
  "🤖",
  "🐲",
  "🌮",
] as const;

export function randomEmoji(): string {
  return MEMBER_EMOJIS[Math.floor(Math.random() * MEMBER_EMOJIS.length)];
}

/** Regiones de streaming soportadas (watch_region de TMDB). */
export const REGIONS = [
  { code: "AR", label: "Argentina" },
  { code: "UY", label: "Uruguay" },
  { code: "MX", label: "México" },
  { code: "ES", label: "España" },
  { code: "CL", label: "Chile" },
  { code: "CO", label: "Colombia" },
  { code: "US", label: "Estados Unidos" },
] as const;

/** localStorage: recordar el apodo entre sesiones. */
export const NICKNAME_KEY = "mm.nickname";
export const EMOJI_KEY = "mm.emoji";

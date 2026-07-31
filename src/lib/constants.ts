/** Metadatos y constantes globales de la app. Cambialos para rebrandear. */
export const siteConfig = {
  name: "Planazo",
  description:
    "Pónganse de acuerdo en qué hacer. En grupo, deslizando, sin peleas.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "¿Qué hacemos hoy?",
} as const;

/** Rutas usadas en toda la app (evita strings mágicos). */
export const routes = {
  home: "/",
  room: (code: string) => `/room/${code}`,
  login: "/login",
  register: "/register",
  profile: "/profile",
  settings: "/settings",
  signOut: "/auth/sign-out",
} as const;

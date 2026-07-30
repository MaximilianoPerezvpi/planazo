/** Metadatos y constantes globales de la app. Cambialos para rebrandear. */
export const siteConfig = {
  name: "Movie Matcher",
  description:
    "Deslizá películas con tus amigos y descubran juntos qué mirar. Cuando todos coinciden, ¡es MATCH!",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "¿Qué miramos hoy?",
} as const;

/** Rutas usadas en toda la app (evita strings mágicos). */
export const routes = {
  home: "/",
  room: (code: string) => `/room/${code}`,
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  projects: "/projects",
  profile: "/profile",
  settings: "/settings",
  signOut: "/auth/sign-out",
} as const;

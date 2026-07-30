import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/constants";

/**
 * Web App Manifest → hace la app instalable ("Agregar a pantalla de inicio").
 * Next.js lo sirve en /manifest.webmanifest y agrega el <link> automáticamente.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "Movie Matcher",
    description: siteConfig.description,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07070d",
    theme_color: "#07070d",
    lang: "es",
    categories: ["entertainment", "social", "lifestyle"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

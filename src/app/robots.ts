import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // El área privada no tiene por qué indexarse.
      disallow: ["/dashboard", "/projects", "/profile", "/settings"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

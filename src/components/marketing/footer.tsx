import { Rocket } from "lucide-react";
import { siteConfig } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Rocket className="h-4 w-4" />
          <span>
            {siteConfig.name} · {new Date().getFullYear()}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Hecho con Next.js, Supabase y demasiado café.
        </p>
      </div>
    </footer>
  );
}

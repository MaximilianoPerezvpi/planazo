import Link from "next/link";
import { Rocket } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig, routes } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid" aria-hidden />

      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <Link
        href={routes.home}
        className="mb-8 flex items-center gap-2 font-semibold"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Rocket className="h-5 w-5" />
        </span>
        <span className="text-xl tracking-tight">{siteConfig.name}</span>
      </Link>

      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}

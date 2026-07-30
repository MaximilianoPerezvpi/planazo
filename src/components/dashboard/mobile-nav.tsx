"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Rocket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { NavLinks } from "@/components/dashboard/nav-links";
import { siteConfig, routes } from "@/lib/constants";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="left-0 top-0 h-full max-w-[280px] translate-x-0 translate-y-0 gap-0 rounded-none border-y-0 border-l-0 p-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:rounded-none">
        <DialogTitle className="sr-only">Menú de navegación</DialogTitle>
        <div className="flex h-16 items-center border-b px-6">
          <Link
            href={routes.home}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 font-semibold"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Rocket className="h-4 w-4" />
            </span>
            <span className="tracking-tight">{siteConfig.name}</span>
          </Link>
        </div>
        <div className="p-4">
          <NavLinks onNavigate={() => setOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

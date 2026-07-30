import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/constants";

export function CTA({ isAuthed }: { isAuthed: boolean }) {
  return (
    <section id="cta" className="container scroll-mt-20 py-24">
      <div className="relative overflow-hidden rounded-2xl border bg-card px-6 py-16 text-center sm:px-16">
        <div className="pointer-events-none absolute inset-0 -z-10 glow" aria-hidden />
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          Dejá de escribir el mismo boilerplate
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Cloná, conectá tu Supabase y desplegá en Vercel en minutos. El resto
          del tiempo, construí lo que hace único a tu producto.
        </p>
        <div className="mt-8">
          <Button asChild size="lg">
            <Link href={isAuthed ? routes.dashboard : routes.register}>
              {isAuthed ? "Volver al dashboard" : "Arrancar ahora"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

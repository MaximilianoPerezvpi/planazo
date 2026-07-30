import {
  ShieldCheck,
  Database,
  Palette,
  Zap,
  Moon,
  Search,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

const features = [
  {
    icon: ShieldCheck,
    title: "Autenticación real",
    description:
      "Registro, login y sesiones con Supabase Auth. Rutas privadas protegidas desde el middleware.",
  },
  {
    icon: Database,
    title: "Postgres con RLS",
    description:
      "Row Level Security activado: cada usuario ve y edita solo sus propios datos. Sin fugas.",
  },
  {
    icon: Zap,
    title: "Server Actions",
    description:
      "Mutaciones tipadas con validación Zod en el servidor. Sin endpoints sueltos que mantener.",
  },
  {
    icon: Palette,
    title: "shadcn/ui + Tailwind",
    description:
      "Componentes accesibles que son tuyos: los editás sin pelear con una librería cerrada.",
  },
  {
    icon: Moon,
    title: "Modo oscuro",
    description:
      "Claro, oscuro o el del sistema, sin parpadeo al cargar. Persistido entre visitas.",
  },
  {
    icon: Search,
    title: "SEO incluido",
    description:
      "Metadata, Open Graph, sitemap y robots configurados. Listo para que te encuentren.",
  },
];

export function Features() {
  return (
    <section id="features" className="container scroll-mt-20 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Todo lo aburrido, ya resuelto
        </h2>
        <p className="mt-4 text-muted-foreground">
          La plomería que repetís en cada proyecto, lista desde el primer commit.
          Vos ponés la idea.
        </p>
      </div>

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <Card key={f.title} className="transition-colors hover:border-primary/40">
            <CardHeader>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">{f.title}</CardTitle>
              <CardDescription>{f.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}

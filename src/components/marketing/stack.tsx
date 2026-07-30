const stack = [
  "Next.js 15",
  "TypeScript",
  "Tailwind CSS",
  "shadcn/ui",
  "Supabase",
  "React Hook Form",
  "Zod",
  "Framer Motion",
];

export function Stack() {
  return (
    <section id="stack" className="scroll-mt-20 border-y bg-secondary/30 py-16">
      <div className="container">
        <p className="text-center text-sm font-medium uppercase tracking-widest text-muted-foreground">
          Construido con herramientas que ya conocés
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {stack.map((tech) => (
            <span
              key={tech}
              className="font-mono text-sm text-foreground/70 transition-colors hover:text-primary"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

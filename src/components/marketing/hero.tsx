"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Github, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig, routes } from "@/lib/constants";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] as const },
  },
};

export function Hero({ isAuthed }: { isAuthed: boolean }) {
  return (
    <section className="relative overflow-hidden">
      {/* Firma visual: grilla técnica + glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid" aria-hidden />
      <div className="pointer-events-none absolute inset-0 -z-10 glow" aria-hidden />

      <div className="container flex flex-col items-center py-24 text-center sm:py-32">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex max-w-3xl flex-col items-center"
        >
          <motion.div variants={item}>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Next.js 15 · Supabase · TypeScript
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="text-balance text-4xl font-bold tracking-tight sm:text-6xl"
          >
            {siteConfig.tagline}
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-balance text-lg text-muted-foreground"
          >
            {siteConfig.description}
          </motion.p>

          <motion.div
            variants={item}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button asChild size="lg">
              <Link href={isAuthed ? routes.dashboard : routes.register}>
                {isAuthed ? "Ir al dashboard" : "Crear cuenta gratis"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#stack">
                <Github className="h-4 w-4" />
                Ver el stack
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

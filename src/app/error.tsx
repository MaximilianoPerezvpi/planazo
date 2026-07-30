"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Acá podés enganchar tu servicio de logging (Sentry, etc.).
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Algo salió mal</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        Ocurrió un error inesperado. Probá de nuevo; si sigue, refrescá la
        página.
      </p>
      <Button onClick={reset} className="mt-6">
        Reintentar
      </Button>
    </div>
  );
}

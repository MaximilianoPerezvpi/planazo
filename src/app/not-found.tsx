import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Página no encontrada
      </h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        La página que buscás no existe o se movió de lugar.
      </p>
      <Button asChild className="mt-6">
        <Link href={routes.home}>Volver al inicio</Link>
      </Button>
    </div>
  );
}

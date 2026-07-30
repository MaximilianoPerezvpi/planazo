/* eslint-disable @next/next/no-img-element */
import { Tv } from "lucide-react";
import type { WatchProvider } from "@/lib/movie-matcher/types";

/**
 * Plataformas donde ver la peli (streaming por suscripción principalmente).
 * Los logos vienen de TMDB (JustWatch). Muestra un mensaje si no hay datos.
 */
export function ProvidersRow({
  flatrate,
  rent,
  buy,
  region,
  link,
}: {
  flatrate: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
  region: string;
  link?: string | null;
}) {
  const hasAny = flatrate.length || rent.length || buy.length;

  if (!hasAny) {
    return (
      <p className="flex items-center gap-2 text-sm text-white/50">
        <Tv className="size-4" />
        Sin plataformas disponibles en {region} por ahora.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <ProviderGroup label="Incluida en" providers={flatrate} />
      <ProviderGroup label="Alquiler" providers={rent} />
      <ProviderGroup label="Compra" providers={buy} />
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-xs font-medium text-primary/90 underline-offset-2 hover:underline"
        >
          Ver todas las opciones en {region} →
        </a>
      )}
    </div>
  );
}

function ProviderGroup({
  label,
  providers,
}: {
  label: string;
  providers: WatchProvider[];
}) {
  if (!providers.length) return null;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs font-medium uppercase tracking-wide text-white/50">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {providers.map((p) => (
          <div key={p.id} title={p.name} className="group relative">
            {p.logo ? (
              <img
                src={p.logo}
                alt={p.name}
                width={36}
                height={36}
                className="size-9 rounded-lg ring-1 ring-white/15"
              />
            ) : (
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-[10px] text-white/70 ring-1 ring-white/15">
                {p.name.slice(0, 3)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

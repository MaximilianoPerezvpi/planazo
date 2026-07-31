"use client";

import { Clapperboard, Heart, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type RoomTab = "deck" | "matches" | "sala";

const TABS: {
  id: RoomTab;
  label: string;
  Icon: typeof Clapperboard;
}[] = [
  { id: "deck", label: "Deck", Icon: Clapperboard },
  { id: "matches", label: "Matches", Icon: Heart },
  { id: "sala", label: "Sala", Icon: Users },
];

/**
 * Barra de navegación inferior de la sala (estilo app nativa).
 * Flotante, con cristal, y respeta el área segura del móvil.
 */
export function BottomNav({
  value,
  onChange,
  matchesCount = 0,
}: {
  value: RoomTab;
  onChange: (tab: RoomTab) => void;
  matchesCount?: number;
}) {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-safe">
      <div
        role="tablist"
        aria-label="Navegación de la sala"
        className="pointer-events-auto mx-4 mb-1 grid grid-cols-3 gap-1 rounded-full p-1.5 mm-glass shadow-2xl"
      >
        {TABS.map(({ id, label, Icon }) => {
          const active = value === id;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(id)}
              className={cn(
                "relative flex min-w-[76px] flex-col items-center gap-0.5 rounded-full px-5 py-2 text-xs font-semibold transition-colors",
                active
                  ? "bg-gradient-to-b from-gold-bright to-gold text-[#241a05]"
                  : "text-white/55 hover:text-white/90",
              )}
            >
              <span className="relative">
                <Icon
                  className="size-[22px]"
                  strokeWidth={active ? 2.4 : 2}
                  fill={id === "matches" && active ? "currentColor" : "none"}
                />
                {id === "matches" && matchesCount > 0 && !active && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-[#241a05]">
                    {matchesCount}
                  </span>
                )}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

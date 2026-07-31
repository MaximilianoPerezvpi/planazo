"use client";

import { useEffect, useState } from "react";
import { Popcorn } from "lucide-react";

/**
 * Pantalla de carga de marca al abrir la app INSTALADA (modo standalone).
 * Cubre el arranque en frío y se desvanece. En la web normal no aparece.
 */
export function LaunchSplash() {
  const [show, setShow] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const nav = window.navigator as Navigator & { standalone?: boolean };
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      nav.standalone === true;
    if (!standalone) return;

    setShow(true);
    const t1 = setTimeout(() => setFading(true), 700);
    const t2 = setTimeout(() => setShow(false), 1150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-[#0a0a0e] transition-opacity duration-500"
      style={{ opacity: fading ? 0 : 1 }}
      aria-hidden="true"
    >
      <div
        className="flex size-20 items-center justify-center rounded-[24px] border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.02]"
        style={{
          boxShadow:
            "0 0 0 1px rgba(245,184,64,.15), 0 20px 50px -18px rgba(245,184,64,.5)",
          animation: "mm-pop 0.5s ease-out",
        }}
      >
        <Popcorn className="size-11 text-white" />
      </div>
      <p className="text-lg font-bold tracking-tight text-white">
        Movie <span className="text-gold-grad">Matcher</span>
      </p>
    </div>
  );
}

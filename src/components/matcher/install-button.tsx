"use client";

import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, MoreVertical } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

/** Evento no estándar de Chrome para instalar la PWA. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

/**
 * Botón visible para instalar la app en el celu.
 * - Android/Chrome: usa el prompt nativo (beforeinstallprompt).
 * - iPhone/Safari (y fallback): abre instrucciones "Agregar a inicio".
 * Se oculta si la app ya está instalada (modo standalone).
 */
export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [hidden, setHidden] = useState(true);
  const [isIOS, setIsIOS] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (isStandalone()) {
      setHidden(true);
      return;
    }
    setHidden(false);

    const ua = navigator.userAgent || "";
    const nav = navigator as Navigator & { maxTouchPoints: number };
    const ios =
      /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === "MacIntel" && nav.maxTouchPoints > 1);
    setIsIOS(ios);

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferred(null);
      setHidden(true);
    };
    window.addEventListener("beforeinstallprompt", onBIP);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden) return null;

  const handleClick = async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice.catch(() => {});
      setDeferred(null);
      return;
    }
    // iOS o Android sin evento disponible → mostrar instrucciones manuales.
    setSheetOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
      >
        <Download className="size-4" />
        Instalar la app en tu celular
      </button>

      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent className="border-white/10 bg-[#0c0c14] text-white sm:max-w-sm">
          <DialogTitle className="text-white">
            Agregar Movie Matcher al inicio
          </DialogTitle>

          {isIOS ? (
            <ol className="space-y-4 py-2">
              <Step n={1}>
                Tocá el botón <b>Compartir</b>
                <Share className="mx-1 inline size-4 -translate-y-0.5" />
                en la barra de abajo de Safari.
              </Step>
              <Step n={2}>
                Deslizá y elegí{" "}
                <b>“Agregar a inicio”</b>
                <SquarePlus className="mx-1 inline size-4 -translate-y-0.5" />.
              </Step>
              <Step n={3}>
                Tocá <b>“Agregar”</b> arriba a la derecha. ¡Listo! 🍿
              </Step>
              <p className="rounded-lg bg-amber-400/10 px-3 py-2 text-xs text-amber-200/90">
                Tiene que ser en <b>Safari</b>. Si abriste el link en Instagram o
                Chrome, abrilo en Safari primero.
              </p>
            </ol>
          ) : (
            <ol className="space-y-4 py-2">
              <Step n={1}>
                Tocá el menú
                <MoreVertical className="mx-1 inline size-4 -translate-y-0.5" />
                (arriba a la derecha del navegador).
              </Step>
              <Step n={2}>
                Elegí <b>“Instalar aplicación”</b> o{" "}
                <b>“Agregar a pantalla principal”</b>.
              </Step>
              <Step n={3}>Confirmá y te queda el ícono en el celu. 🍿</Step>
            </ol>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/25 text-sm font-bold text-primary">
        {n}
      </span>
      <span className="pt-0.5 text-sm leading-relaxed text-white/80">
        {children}
      </span>
    </li>
  );
}

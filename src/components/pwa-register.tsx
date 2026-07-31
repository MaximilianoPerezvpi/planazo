"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Registra el service worker y avisa cuando hay una versión nueva desplegada,
 * ofreciendo recargar para aplicarla.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (nw.state === "installed" && navigator.serviceWorker.controller) {
                toast("Hay una versión nueva 🍿", {
                  description: "Actualizá para tener lo último.",
                  duration: 12000,
                  action: {
                    label: "Actualizar",
                    onClick: () => reg.waiting?.postMessage("skip-waiting"),
                  },
                });
              }
            });
          });
        })
        .catch(() => {
          /* si falla, la app funciona igual (sin caché offline) */
        });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}

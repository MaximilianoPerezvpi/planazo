"use client";

import { useEffect } from "react";

/**
 * Registra el service worker en el navegador (necesario para que la PWA sea
 * instalable y para cachear assets). No renderiza nada.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* si falla, la app sigue funcionando igual (sin cache offline) */
      });
    };

    // Si la página ya terminó de cargar, registrá ya; si no, esperá al load.
    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}

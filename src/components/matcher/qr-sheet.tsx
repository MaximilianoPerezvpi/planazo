"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Loader2 } from "lucide-react";
import { Sheet } from "./ui/sheet";

/** Muestra un QR (generado en el cliente) para unirse a la sala escaneando. */
export function QrSheet({
  url,
  code,
  open,
  onOpenChange,
}: {
  url: string;
  code: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !url) return;
    let cancelled = false;
    QRCode.toDataURL(url, {
      width: 640,
      margin: 1,
      color: { dark: "#0a0a0e", light: "#ffffff" },
    })
      .then((d) => !cancelled && setDataUrl(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, url]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Código QR de la sala">
      <div className="flex flex-col items-center gap-5 p-6 pb-8 text-center">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">Escaneá para unirte</h2>
          <p className="text-sm text-white/50">
            Apuntá la cámara del celular al código
          </p>
        </div>

        <div className="flex size-64 items-center justify-center rounded-3xl bg-white p-3">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dataUrl} alt="Código QR" className="size-full" />
          ) : (
            <Loader2 className="size-8 animate-spin text-black/30" />
          )}
        </div>

        <div className="rounded-full border border-white/10 bg-white/5 px-5 py-2">
          <span className="font-mono text-2xl font-bold tracking-[0.25em] text-white">
            {code}
          </span>
        </div>
      </div>
    </Sheet>
  );
}

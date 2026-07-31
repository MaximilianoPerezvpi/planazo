import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata = {
  title: "Sin conexión",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="dark mm-app flex min-h-[100dvh] flex-col items-center justify-center gap-5 px-6 text-center text-white">
      <div className="flex size-20 items-center justify-center rounded-3xl bg-white/5 ring-1 ring-white/10">
        <WifiOff className="size-9 text-white/50" />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold">Sin conexión 🍿</h1>
        <p className="max-w-xs text-white/55">
          Las salas en vivo necesitan internet. Reconectate y volvé a intentar.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-full bg-gradient-to-b from-gold-bright to-gold px-6 py-3 font-bold text-[#241a05]"
      >
        Reintentar
      </Link>
    </div>
  );
}

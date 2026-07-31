import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomClient } from "@/components/matcher/room-client";
import { normalizeCode } from "@/lib/movie-matcher/constants";

export const metadata: Metadata = {
  title: "Sala",
  robots: { index: false, follow: false },
};

export default async function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = normalizeCode(code);
  if (!normalized) notFound();

  return (
    <div className="dark mm-app mm-grain min-h-[100dvh] text-white">
      <RoomClient code={normalized} />
    </div>
  );
}

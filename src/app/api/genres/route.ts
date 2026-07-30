import { NextResponse } from "next/server";
import { getGenres, isTmdbConfigured } from "@/lib/tmdb";

export async function GET() {
  if (!isTmdbConfigured()) {
    return NextResponse.json({ error: "tmdb_not_configured" }, { status: 503 });
  }
  try {
    const genres = await getGenres();
    return NextResponse.json({ genres });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "unknown" },
      { status: 502 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getDeck, isTmdbConfigured } from "@/lib/tmdb";

/**
 * Devuelve una página del "mazo" de películas para una sala.
 * Params: ?page=1&genre=28&region=AR&minRating=6
 * El orden es determinístico (popularidad) para que todos vean lo mismo.
 */
export async function GET(req: NextRequest) {
  if (!isTmdbConfigured()) {
    return NextResponse.json({ error: "tmdb_not_configured" }, { status: 503 });
  }

  const sp = req.nextUrl.searchParams;
  const page = Number(sp.get("page") ?? "1") || 1;
  const genreParam = sp.get("genre");
  const genreId = genreParam ? Number(genreParam) : null;
  const region = sp.get("region") ?? "AR";
  const minRating = Number(sp.get("minRating") ?? "0") || 0;

  try {
    const deck = await getDeck({ page, genreId, region, minRating });
    return NextResponse.json(deck);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "unknown" },
      { status: 502 },
    );
  }
}

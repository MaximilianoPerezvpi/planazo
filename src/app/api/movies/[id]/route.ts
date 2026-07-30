import { NextRequest, NextResponse } from "next/server";
import { getMovieDetail, isTmdbConfigured } from "@/lib/tmdb";

/**
 * Detalle completo de una película: trailer, plataformas (según región),
 * géneros, sinopsis y puntuación (IMDb real si hay OMDb, si no TMDB).
 * Params: ?region=AR
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isTmdbConfigured()) {
    return NextResponse.json({ error: "tmdb_not_configured" }, { status: 503 });
  }

  const { id } = await params;
  const movieId = Number(id);
  if (!Number.isFinite(movieId)) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  const region = req.nextUrl.searchParams.get("region") ?? "AR";

  try {
    const detail = await getMovieDetail(movieId, region);
    return NextResponse.json(detail);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "unknown" },
      { status: 502 },
    );
  }
}

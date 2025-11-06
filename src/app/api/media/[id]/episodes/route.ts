import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

// GET /api/media/:id/episodes
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params; // Next 15+: params is a Promise
  const mediaId = Number(id);
  if (!Number.isFinite(mediaId)) {
    return NextResponse.json({ error: "Invalid media id" }, { status: 400 });
  }

  // Use the view so it works for Movies (single episode) and TV (season+episode)
  const [rows] = await pool.query(
    `
    SELECT
      e.EpisodeID,
      e.MediaID,
      s.SeasonNumber,
      e.EpisodeNumber,
      e.Title AS EpisodeTitle,
      e.DurationSeconds
    FROM Episode e
    LEFT JOIN Season s ON s.SeasonID = e.SeasonID
    WHERE e.MediaID = ?
    ORDER BY s.SeasonNumber, e.EpisodeNumber
    `,
    [mediaId]
  );

  return NextResponse.json(rows);
}

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { pool } from "@/lib/db";

// GET /api/history
// Returns user's recently watched episodes with media info + progress %
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  // Join ViewHistory with the v_WatchableContent view for episode + media info
  const [rows] = await pool.query(
    `
    SELECT
      vh.EpisodeID,
      vh.ProgressSeconds,
      vh.LastWatched,
      v.MediaID,
      v.MediaTitle,
      v.MediaType,
      v.SeasonNumber,
      v.EpisodeNumber,
      v.EpisodeTitle,
      v.DurationSeconds,
      ROUND(100 * vh.ProgressSeconds / NULLIF(v.DurationSeconds,0), 1) AS ProgressPct
    FROM ViewHistory vh
    JOIN v_WatchableContent v ON v.EpisodeID = vh.EpisodeID
    WHERE vh.UserID = ?
    ORDER BY vh.LastWatched DESC
    LIMIT 50
    `,
    [userId]
  );

  return NextResponse.json(rows);
}

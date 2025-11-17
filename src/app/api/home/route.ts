import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { callProc, pool } from "@/lib/db";

// GET /api/home
// Returns: featured, recommended, continueWatching, topRated, byGenre (Action/Drama/Sci-Fi)
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id || 0);

  // Featured: highest-rated media (or most recent high-rated)
  const [[featured]]: any = await pool.query(`
    SELECT m.*
    FROM Media m
    ORDER BY m.AverageRating DESC, m.ReleaseYear DESC, m.MediaID DESC
    LIMIT 1
  `);

  // Recommended (if logged in)
  let recommended: any[] = [];
  if (Number.isFinite(userId) && userId > 0) {
    try {
      recommended = await callProc<any>("sp_GetRecommendationsForUser", [userId]);
    } catch {
      recommended = [];
    }
  }

  // Continue Watching (distinct media via ViewHistory)
  const [continueWatching]: any = await pool.query(`
    SELECT
      v.MediaID, v.MediaTitle AS Title, v.MediaType, MAX(v.LastWatched) AS LastWatched
    FROM (
      SELECT
        vh.LastWatched, vh.UserID,
        vw.EpisodeID, vw.MediaID, vw.MediaTitle, vw.MediaType
      FROM ViewHistory vh
      JOIN v_WatchableContent vw ON vw.EpisodeID = vh.EpisodeID
    ) v
    WHERE v.UserID = ?
    GROUP BY v.MediaID, v.MediaTitle, v.MediaType
    ORDER BY MAX(v.LastWatched) DESC
    LIMIT 18
  `, [userId || 0]);

  // Top Rated (global)
  const [topRated]: any = await pool.query(`
    SELECT MediaID, Title, ReleaseYear, MediaType, AverageRating
    FROM Media
    ORDER BY AverageRating DESC, ReleaseYear DESC
    LIMIT 24
  `);

  // By Genre rows
  async function byGenre(name: string) {
    const [rows] = await pool.query(
      `
      SELECT m.MediaID, m.Title, m.ReleaseYear, m.MediaType, m.AverageRating
      FROM Media m
      JOIN MediaGenre mg ON mg.MediaID = m.MediaID
      JOIN Genre g ON g.GenreID = mg.GenreID
      WHERE g.Name = ?
      ORDER BY m.ReleaseYear DESC, m.MediaID DESC
      LIMIT 24
      `,
      [name]
    );
    return rows as any[];
  }

  const [action, drama, scifi] = await Promise.all([
    byGenre("Action"),
    byGenre("Drama"),
    byGenre("Sci-Fi"),
  ]);

  return NextResponse.json({
    featured: featured || null,
    recommended,
    continueWatching,
    topRated,
    byGenre: {
      Action: action,
      Drama: drama,
      "Sci-Fi": scifi,
    },
  });
}

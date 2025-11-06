import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { pool } from "@/lib/db";

// GET /api/rate?mediaId=1  -> returns { score, reviewText } for logged-in user (or null)
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const mediaId = Number(searchParams.get("mediaId"));
  if (!Number.isFinite(mediaId)) {
    return NextResponse.json({ error: "Invalid mediaId" }, { status: 400 });
  }

  const [rows] = await pool.query(
    `SELECT Score, ReviewText FROM Rating WHERE UserID=? AND MediaID=?`,
    [userId, mediaId]
  );

  const row = (rows as any[])[0] || null;
  return NextResponse.json(row);
}

// POST /api/rate  -> body: { mediaId, score, reviewText? }
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const { mediaId, score, reviewText } = await req.json();

  if (!Number.isFinite(mediaId) || !Number.isFinite(score) || score < 1 || score > 5) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await pool.query(
    `INSERT INTO Rating (UserID, MediaID, Score, ReviewText)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       Score=VALUES(Score),
       ReviewText=VALUES(ReviewText),
       CreatedAt=CURRENT_TIMESTAMP`,
    [userId, mediaId, score, reviewText ?? null]
  );

  // Triggers will update Media.AverageRating for us
  return NextResponse.json({ ok: true });
}

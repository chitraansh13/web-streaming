import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { pool } from "@/lib/db";

// GET /api/watchlist -> list of user's saved media
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const [rows] = await pool.query(
    `SELECT m.MediaID, m.Title, m.ReleaseYear, m.MediaType
     FROM Watchlist w
     JOIN Media m ON m.MediaID = w.MediaID
     WHERE w.UserID = ?
     ORDER BY w.AddedAt DESC`,
    [userId]
  );

  return NextResponse.json(rows);
}

// POST /api/watchlist -> body: { mediaId }
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const { mediaId } = await req.json();
  if (!Number.isFinite(mediaId)) {
    return NextResponse.json({ error: "Invalid mediaId" }, { status: 400 });
  }

  await pool.query(
    `INSERT IGNORE INTO Watchlist (UserID, MediaID) VALUES (?, ?)`,
    [userId, mediaId]
  );

  return NextResponse.json({ ok: true });
}

// DELETE /api/watchlist -> body: { mediaId }
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const { mediaId } = await req.json();
  if (!Number.isFinite(mediaId)) {
    return NextResponse.json({ error: "Invalid mediaId" }, { status: 400 });
  }

  await pool.query(
    `DELETE FROM Watchlist WHERE UserID = ? AND MediaID = ?`,
    [userId, mediaId]
  );

  return NextResponse.json({ ok: true });
}

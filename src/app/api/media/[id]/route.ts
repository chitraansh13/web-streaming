import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;               // 👈 await params
  const mediaId = Number(id);
  if (!Number.isFinite(mediaId)) {
    return NextResponse.json({ error: "Invalid media id" }, { status: 400 });
  }

  const conn = await pool.getConnection();
  try {
    const [mediaRows] = await conn.query(`SELECT * FROM Media WHERE MediaID = ?`, [mediaId]);
    const media = (mediaRows as any[])[0];
    if (!media) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const [genres] = await conn.query(
      `SELECT g.GenreID, g.Name
       FROM MediaGenre mg
       JOIN Genre g ON g.GenreID = mg.GenreID
       WHERE mg.MediaID = ?`,
      [mediaId]
    );

    const [people] = await conn.query(
      `SELECT p.PersonID, p.Name, r.RoleName
       FROM MediaPersonRole mpr
       JOIN Person p ON p.PersonID = mpr.PersonID
       JOIN Role r ON r.RoleID = mpr.RoleID
       WHERE mpr.MediaID = ?`,
      [mediaId]
    );

    return NextResponse.json({ media, genres, people });
  } finally {
    conn.release();
  }
}

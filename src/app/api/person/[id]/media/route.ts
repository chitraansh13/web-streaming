import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

// GET /api/person/:id/media
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params; // ✅ unwrap the params Promise
  const personId = Number(id);
  if (!Number.isFinite(personId)) {
    return NextResponse.json({ error: "Invalid person ID" }, { status: 400 });
  }

  const [rows] = await pool.query(
    `SELECT 
        m.MediaID, 
        m.Title, 
        m.ReleaseYear, 
        r.RoleName
     FROM MediaPersonRole mpr
     JOIN Media m ON m.MediaID = mpr.MediaID
     JOIN Role r ON r.RoleID = mpr.RoleID
     WHERE mpr.PersonID = ?
     ORDER BY m.ReleaseYear DESC, m.Title ASC`,
    [personId]
  );

  return NextResponse.json(rows);
}

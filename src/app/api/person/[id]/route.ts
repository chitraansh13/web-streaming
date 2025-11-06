import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

// GET /api/person/:id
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
    `SELECT PersonID, Name, Bio, Birthdate
     FROM Person
     WHERE PersonID = ?`,
    [personId]
  );

  const person = (rows as any[])[0];
  if (!person) {
    return NextResponse.json({ error: "Person not found" }, { status: 404 });
  }

  return NextResponse.json(person);
}

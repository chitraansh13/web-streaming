import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { pool } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const [rows] = await pool.query(
    `SELECT DeviceID, DeviceType, OS, LastLogin FROM Device WHERE UserID = ? ORDER BY LastLogin DESC`,
    [userId]
  );

  return NextResponse.json(rows);
}

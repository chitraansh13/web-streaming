import { NextResponse } from "next/server";
import { callProc } from "@/lib/db";

// GET /api/recommendations?userId=1
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = Number(searchParams.get("userId"));
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
  }
  const rows = await callProc("sp_GetRecommendationsForUser", [userId]);
  return NextResponse.json(Array.isArray(rows) ? rows : []);
}

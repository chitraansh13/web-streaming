import { NextResponse } from "next/server";
import { callProc } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = Number(searchParams.get("userId") ?? 1); // temp default for testing
  const rows = await callProc("sp_GetRecommendationsForUser", [userId]);
  return NextResponse.json(rows);
}

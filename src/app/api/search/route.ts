import { NextResponse } from "next/server";
import { callProc } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const rows = await callProc("sp_Search", [q]);
  return NextResponse.json(rows);
}

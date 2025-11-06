import { NextResponse } from "next/server";
import { callProc } from "@/lib/db";

export async function POST(req: Request) {
  const { name, email, password } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // sp_RegisterUser does SHA2 hashing inside MySQL
  const rows = await callProc<{ UserID: number }>("sp_RegisterUser", [name, email, password]);
  const userId = rows?.[0]?.UserID;
  return NextResponse.json({ ok: true, userId });
}

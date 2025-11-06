import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { callProc } from "@/lib/db";

// POST /api/history/record
// Body: { episodeId: number, progressSeconds: number }
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const { episodeId, progressSeconds } = await req.json();
  if (!Number.isFinite(episodeId) || !Number.isFinite(progressSeconds) || progressSeconds < 0) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // Your stored procedure: sp_RecordWatchProgress(p_UserID, p_EpisodeID, p_ProgressSeconds)
  await callProc("sp_RecordWatchProgress", [userId, episodeId, progressSeconds]);

  return NextResponse.json({ ok: true });
}

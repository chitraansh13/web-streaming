import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { pool } from "@/lib/db";

// GET → list plans
export async function GET() {
  const [plans] = await pool.query(`SELECT * FROM Plan ORDER BY Cost ASC`);
  return NextResponse.json(plans);
}

// POST → add subscription for user
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const { planId } = await req.json();
  if (!Number.isFinite(planId)) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const end = new Date();
  end.setMonth(end.getMonth() + 1); // 1-month subscription

  await pool.query(
    `INSERT INTO Subscription (UserID, PlanID, StartDate, EndDate, Status)
     VALUES (?, ?, NOW(), ?, 'Active')`,
    [userId, planId, end]
  );

  return NextResponse.json({ ok: true });
}

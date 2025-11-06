import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { pool } from "@/lib/db";

// GET /api/subscription/status
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = Number((session?.user as any)?.id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ active: false, message: "Unauthenticated" }, { status: 401 });
  }

  // Call the SQL function directly
  const [[row]]: any = await pool.query(
    `SELECT fn_CheckSubscriptionActive(?) AS Active`,
    [userId]
  );

  const [[sub]]: any = await pool.query(
    `
    SELECT s.StartDate, s.EndDate, s.Status, p.PlanName, p.MaxResolution, p.Cost
    FROM Subscription s
    JOIN Plan p ON p.PlanID = s.PlanID
    WHERE s.UserID = ?
    ORDER BY s.StartDate DESC
    LIMIT 1
    `,
    [userId]
  );

  return NextResponse.json({
    active: Boolean(row?.Active),
    plan: sub?.PlanName ?? null,
    cost: sub?.Cost ?? null,
    resolution: sub?.MaxResolution ?? null,
    startDate: sub?.StartDate ?? null,
    endDate: sub?.EndDate ?? null,
    status: sub?.Status ?? "Inactive",
  });
}

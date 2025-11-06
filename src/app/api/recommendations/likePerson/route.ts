import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

// GET /api/recommendations/likePerson?personId=4&role=Director
// role can be "All" | "Actor" | "Director" | "Producer" (default: "All")
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const personId = Number(searchParams.get("personId"));
  const roleParam = (searchParams.get("role") ?? "All") as
    | "All"
    | "Actor"
    | "Director"
    | "Producer";

  if (!Number.isFinite(personId)) {
    return NextResponse.json({ error: "Invalid personId" }, { status: 400 });
  }

  // null role means "All" i.e., don't filter by role
  const roleFilter = roleParam === "All" ? null : roleParam;

  // MySQL 8+ CTE-based scoring, similar to your user-rec procedure
  const sql = `
    WITH
    PersonMedia AS (
      SELECT DISTINCT mpr.MediaID
      FROM MediaPersonRole mpr
      JOIN Role r ON r.RoleID = mpr.RoleID
      WHERE mpr.PersonID = ?
        AND ( ? IS NULL OR r.RoleName = ? )
    ),
    PreferredGenres AS (
      SELECT DISTINCT mg.GenreID
      FROM MediaGenre mg
      JOIN PersonMedia pm ON pm.MediaID = mg.MediaID
    ),
    PreferredActors AS (
      SELECT DISTINCT mpr.PersonID
      FROM MediaPersonRole mpr
      JOIN Role r ON r.RoleID = mpr.RoleID
      JOIN PersonMedia pm ON pm.MediaID = mpr.MediaID
      WHERE r.RoleName = 'Actor'
    ),
    PreferredDirectors AS (
      SELECT DISTINCT mpr.PersonID
      FROM MediaPersonRole mpr
      JOIN Role r ON r.RoleID = mpr.RoleID
      JOIN PersonMedia pm ON pm.MediaID = mpr.MediaID
      WHERE r.RoleName = 'Director'
    )
    SELECT
      m.MediaID,
      m.Title,
      m.Synopsis,
      m.ReleaseYear,
      m.ParentalRating,
      m.MediaType,
      m.AverageRating,
      (
        10 * (
          SELECT COUNT(DISTINCT mpr2.PersonID)
          FROM MediaPersonRole mpr2
          JOIN Role r2 ON r2.RoleID = mpr2.RoleID
          WHERE mpr2.MediaID = m.MediaID
            AND r2.RoleName = 'Director'
            AND mpr2.PersonID IN (SELECT PersonID FROM PreferredDirectors)
        )
        +
        5 * (
          SELECT COUNT(DISTINCT mpr3.PersonID)
          FROM MediaPersonRole mpr3
          JOIN Role r3 ON r3.RoleID = mpr3.RoleID
          WHERE mpr3.MediaID = m.MediaID
            AND r3.RoleName = 'Actor'
            AND mpr3.PersonID IN (SELECT PersonID FROM PreferredActors)
        )
        +
        1 * (
          SELECT COUNT(DISTINCT mg2.GenreID)
          FROM MediaGenre mg2
          WHERE mg2.MediaID = m.MediaID
            AND mg2.GenreID IN (SELECT GenreID FROM PreferredGenres)
        )
      ) AS RelevanceScore
    FROM Media m
    WHERE
      m.MediaID NOT IN (SELECT MediaID FROM PersonMedia)
      AND (
        EXISTS (
          SELECT 1 FROM MediaGenre mg2
          WHERE mg2.MediaID = m.MediaID
            AND mg2.GenreID IN (SELECT GenreID FROM PreferredGenres)
        )
        OR EXISTS (
          SELECT 1 FROM MediaPersonRole x
          JOIN Role xr ON xr.RoleID = x.RoleID
          WHERE x.MediaID = m.MediaID
            AND xr.RoleName = 'Director'
            AND x.PersonID IN (SELECT PersonID FROM PreferredDirectors)
        )
        OR EXISTS (
          SELECT 1 FROM MediaPersonRole x
          JOIN Role xr ON xr.RoleID = x.RoleID
          WHERE x.MediaID = m.MediaID
            AND xr.RoleName = 'Actor'
            AND x.PersonID IN (SELECT PersonID FROM PreferredActors)
        )
      )
    ORDER BY RelevanceScore DESC, m.AverageRating DESC, m.ReleaseYear DESC, m.Title ASC
    LIMIT 12;
  `;

  const [rows] = await pool.query(sql, [personId, roleFilter, roleFilter]);
  return NextResponse.json(rows);
}

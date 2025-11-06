import mysql from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var __POOL__: mysql.Pool | undefined;
}

export const pool =
  global.__POOL__ ??
  mysql.createPool({
    uri: process.env.DATABASE_URL!,
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
  });

if (process.env.NODE_ENV !== "production") global.__POOL__ = pool;

export async function callProc<T = any>(name: string, args: any[] = []) {
  const conn = await pool.getConnection();
  try {
    const placeholders = args.map(() => "?").join(",");
    const [rows] = await conn.query(`CALL ${name}(${placeholders});`, args);
    // CALL returns an array of result sets; top-level is usually the first one
    // @ts-ignore
    return rows?.[0] as T[];
  } finally {
    conn.release();
  }
}

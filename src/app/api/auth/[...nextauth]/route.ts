import NextAuth, { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import crypto from "crypto";
import { callProc, pool } from "@/lib/db";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login", // <-- use our custom login page
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = credentials?.email ?? "";
        const password = credentials?.password ?? "";
        if (!email || !password) return null;

        // Look up user via your stored procedure
        const rows = await callProc<any>("sp_LoginUser", [email]);
        const user = rows?.[0];
        if (!user) return null;

        // Verify SHA256 password hash (matches your DB)
        const hash = crypto.createHash("sha256").update(password).digest("hex");
        if (hash !== user.PasswordHash) return null;

        // Device logging (non-blocking)
        try {
          const ua: string = (req as any)?.headers?.["user-agent"] || "";
          const deviceType = /\bMobile\b/i.test(ua) ? "Phone" : "Computer";
          const osMatch = ua.match(/\(([^)]+)\)/);
          const os = osMatch ? osMatch[1].split(";")[0]?.trim() : "Unknown";

          await pool.query(
            `INSERT INTO Device (UserID, DeviceType, OS, LastLogin)
             VALUES (?, ?, ?, NOW())
             ON DUPLICATE KEY UPDATE
               DeviceType = VALUES(DeviceType),
               OS = VALUES(OS),
               LastLogin = NOW()`,
            [user.UserID, deviceType, os]
          );
        } catch (e) {
          console.error("Device log error:", e);
        }

        // Minimal session payload
        return { id: String(user.UserID), email: user.Email, name: user.Name };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = (user as any).id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).id = token.uid;
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };

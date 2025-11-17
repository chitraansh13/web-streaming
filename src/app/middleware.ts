import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: [
    // Protect ALL routes except the ones in the negative lookahead:
    "/((?!api/auth|login|register|_next/static|_next/image|favicon.ico).*)",
  ],
};

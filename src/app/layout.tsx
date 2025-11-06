// @ts-ignore: side-effect import of CSS without type declarations
import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100">
        <nav className="border-b border-neutral-800">
          <div className="mx-auto max-w-5xl px-4 py-3 flex gap-6">
            <Link href="/">Home</Link>
            <Link href="/search">Search</Link>
          </div>
        </nav>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}

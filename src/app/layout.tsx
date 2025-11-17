// @ts-ignore: CSS side-effect import has no type declarations
import "./globals.css";
import Providers from "./providers";
import Link from "next/link";
import AuthButtonsClient from "./AuthButtonsClient"; 
import SubscriptionBanner from "./(components)/SubscriptionBanner";
import RouteScrollLock from "./(components)/RouteScrollLock";


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100">
        <Providers>
          <RouteScrollLock />   {/* 👈 scroll lock for /login & /register */}
          <nav className="border-b border-neutral-800">
             <SubscriptionBanner />
            <div className="mx-auto max-w-5xl px-4 py-3 flex gap-6 items-center justify-between">
              <div className="flex gap-6">
                <Link href="/">Home</Link>
                <Link href="/search">Search</Link>
                <Link href="/watchlist">Watchlist</Link>
                <Link href="/history">History</Link>
                <Link href="/profile">Profile</Link>
                <Link href="/devices">Devices</Link>
                <Link href="/subscriptions">Subscriptions</Link>
              </div>
              <AuthButtons />
            </div>
          </nav>
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        </Providers>
      </body>
    </html>
  );
}

/** Inline small client component for auth buttons */
function AuthButtons() {
  return <AuthClientButtons />;
}

function AuthClientButtons() {
  return <AuthButtonsClient />;
}

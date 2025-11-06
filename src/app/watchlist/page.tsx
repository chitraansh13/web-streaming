"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function WatchlistPage() {
  const { data: session, status } = useSession();
  const [list, setList] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userId = (session?.user as any)?.id;

  // Fetch user's watchlist
  useEffect(() => {
    if (status === "loading" || !userId) return;

    (async () => {
      try {
        const res = await fetch("/api/watchlist");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setList(Array.isArray(json) ? json : []);
      } catch (e: any) {
        console.error(e);
        setError(e?.message ?? "Error fetching watchlist");
      }
    })();
  }, [status, userId]);

  if (status === "loading") return <div>Loading session…</div>;
  if (!userId) return <div>Please sign in to view your watchlist.</div>;
  if (error) return <div className="text-red-400">{error}</div>;
  if (!list) return <div>Loading watchlist…</div>;
  if (list.length === 0) return <div>Your watchlist is empty.</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Watchlist</h1>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((m) => (
          <li
            key={m.MediaID}
            className="rounded-xl border border-neutral-800 p-4 hover:bg-neutral-900 transition"
          >
            <Link href={`/media/${m.MediaID}`} className="block">
              <div className="text-lg font-medium">{m.Title}</div>
              <div className="text-sm opacity-70">
                {m.ReleaseYear ?? ""} • {m.MediaType}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

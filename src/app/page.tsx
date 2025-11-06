"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function HomePage() {
  const { data: session, status } = useSession();
  const [recs, setRecs] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userId = (session?.user as any)?.id;

  useEffect(() => {
    if (status === "loading") return;
    if (!userId) { setRecs([]); return; }

    (async () => {
      try {
        const res = await fetch(`/api/recommendations?userId=${userId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setRecs(Array.isArray(json) ? json : []);
      } catch (e: any) {
        console.error("Recommendations fetch failed:", e);
        setError(e?.message ?? "Failed to load");
        setRecs([]);
      }
    })();
  }, [status, userId]);

  if (status === "loading") return <div>Loading session…</div>;
  if (!userId) return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">Welcome</h1>
      <p className="opacity-80">Sign in to get personalized recommendations.</p>
      <div className="mt-4">
        <a href="/login" className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900">
          Sign in
        </a>
      </div>
    </div>
  );

  if (recs === null) return <div>Loading recommendations…</div>;
  if (error) return <div>Failed to load: {error}</div>;
  if (!recs.length) return <div>No recommendations yet. Rate a few titles!</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Recommendations</h1>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {recs.map((r: any) => (
          <li key={r.MediaID} className="rounded-xl border border-neutral-800 p-4 hover:bg-neutral-900 transition">
            <Link href={`/media/${r.MediaID}`} className="block">
              <div className="text-lg">{r.Title}</div>
              <div className="text-sm opacity-70">
                Score: {r.RelevanceScore} • Avg {r.AverageRating ?? "-"}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

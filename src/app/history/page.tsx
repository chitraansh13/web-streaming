"use client";

import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type HistoryRow = {
  EpisodeID: number;
  ProgressSeconds: number;
  LastWatched: string;
  MediaID: number;
  MediaTitle: string;
  MediaType: "Movie" | "TVShow";
  SeasonNumber: number | null;
  EpisodeNumber: number | null;
  EpisodeTitle: string;
  DurationSeconds: number;
  ProgressPct: number | null;
};

export default function HistoryPage() {
  const { data: session, status } = useSession();
  const [rows, setRows] = useState<HistoryRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const userId = (session?.user as any)?.id;

  useEffect(() => {
    if (status === "loading" || !userId) return;
    (async () => {
      try {
        const res = await fetch("/api/history");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setRows(Array.isArray(json) ? json : []);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load");
        setRows([]);
      }
    })();
  }, [status, userId]);

  const continueWatching = useMemo(
    () => (rows ?? []).filter((r) => (r.ProgressPct ?? 0) > 0 && (r.ProgressPct ?? 0) < 95),
    [rows]
  );

  if (status === "loading") return <div>Loading session…</div>;
  if (!userId) return <div>Please sign in to view history.</div>;
  if (error) return <div className="text-red-400">{error}</div>;
  if (!rows) return <div>Loading history…</div>;
  if (rows.length === 0) return <div>No watch history yet.</div>;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold mb-4">Continue Watching</h1>
        {continueWatching.length === 0 ? (
          <div className="opacity-70 text-sm">Nothing to continue. Start something new!</div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {continueWatching.map((r) => (
              <li key={r.EpisodeID} className="rounded-xl border border-neutral-800 p-4 hover:bg-neutral-900 transition">
                <Link href={`/media/${r.MediaID}`} className="block">
                  <div className="text-lg font-medium">{r.MediaTitle}</div>
                  <div className="text-sm opacity-70">
                    {r.MediaType === "TVShow"
                      ? `S${r.SeasonNumber ?? "-"} · E${r.EpisodeNumber ?? "-"} — ${r.EpisodeTitle}`
                      : r.EpisodeTitle}
                  </div>
                  <ProgressBar pct={r.ProgressPct ?? 0} />
                  <div className="text-xs opacity-70 mt-1">
                    Last watched: {new Date(r.LastWatched).toLocaleString()}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">All History</h2>
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={`history-${r.EpisodeID}-${r.LastWatched}`} className="rounded-xl border border-neutral-800 p-4">
              <Link href={`/media/${r.MediaID}`} className="block">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <div className="font-medium">{r.MediaTitle}</div>
                    <div className="text-sm opacity-70">
                      {r.MediaType === "TVShow"
                        ? `S${r.SeasonNumber ?? "-"} · E${r.EpisodeNumber ?? "-"} — ${r.EpisodeTitle}`
                        : r.EpisodeTitle}
                    </div>
                  </div>
                  <div className="text-xs opacity-70">{new Date(r.LastWatched).toLocaleString()}</div>
                </div>
                <ProgressBar pct={r.ProgressPct ?? 0} className="mt-2" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProgressBar({ pct, className = "" }: { pct: number; className?: string }) {
  return (
    <div className={`w-full h-2 bg-neutral-800 rounded ${className}`}>
      <div
        className="h-2 rounded bg-neutral-200"
        style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
        aria-label={`Progress ${pct}%`}
      />
    </div>
  );
}

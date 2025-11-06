"use client";

import { use } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import RatingWidget from "../../(components)/RatingWidget";

type MediaDetail = {
  media: {
    MediaID: number;
    Title: string;
    Synopsis: string | null;
    ReleaseYear: number | null;
    ParentalRating: string | null;
    MediaType: string | null;
    AverageRating: number | null;
  };
  genres: { GenreID: number; Name: string }[];
  people: { PersonID: number; Name: string; RoleName: "Actor" | "Director" | "Producer" }[];
};

export default function MediaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const mediaId = Number(id);

  const { data: session } = useSession();
  const userId = (session?.user as any)?.id ?? null;

  const [data, setData] = useState<MediaDetail | null>(null);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loadingWatchlist, setLoadingWatchlist] = useState(false);

  // Fetch media details
  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/media/${mediaId}`);
      const json = await res.json();
      setData(json);
    })();
  }, [mediaId]);

  // Fetch episodes (movies = single episode)
  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/media/${mediaId}/episodes`);
      const json = await res.json();
      setEpisodes(Array.isArray(json) ? json : []);
    })();
  }, [mediaId]);

  // Check if in watchlist
  useEffect(() => {
    if (!userId) {
      setInWatchlist(false);
      return;
    }
    (async () => {
      const res = await fetch("/api/watchlist");
      const items = await res.json();
      setInWatchlist(Array.isArray(items) && items.some((i: any) => i.MediaID === mediaId));
    })();
  }, [userId, mediaId]);

  // Refresh average after rating
  async function refreshMediaAverage() {
    const fresh = await fetch(`/api/media/${mediaId}`).then((r) => r.json());
    setData(fresh);
  }

  // Record progress for testing
  async function recordProgress(episodeId: number, progressSeconds: number) {
    const res = await fetch("/api/history/record", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ episodeId, progressSeconds }),
    });
    if (res.ok) console.log("Progress recorded:", progressSeconds);
  }

  if (!data) return <div>Loading…</div>;

  const { media, genres, people } = data;
  const cast = people.filter((p) => p.RoleName === "Actor");
  const directors = people.filter((p) => p.RoleName === "Director");
  const producers = people.filter((p) => p.RoleName === "Producer");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-baseline gap-3">
        <h1 className="text-3xl font-semibold">{media.Title}</h1>
        <span className="opacity-70">
          {media.ReleaseYear ? `(${media.ReleaseYear})` : ""}
          {media.MediaType ? ` • ${media.MediaType}` : ""}
          {media.ParentalRating ? ` • ${media.ParentalRating}` : ""}
        </span>
      </div>

      {/* Synopsis */}
      {media.Synopsis && <p className="opacity-90">{media.Synopsis}</p>}

      {/* Average rating */}
      <div className="text-sm opacity-80">
        Average rating: <b>{media.AverageRating ?? "-"}</b>
      </div>

      {/* Rating widget */}
      <RatingWidget mediaId={media.MediaID} onRated={() => refreshMediaAverage()} />

      {/* Watchlist button */}
      <div className="pt-3">
        <button
          onClick={async () => {
            if (!userId) return alert("Please sign in first!");
            setLoadingWatchlist(true);
            const method = inWatchlist ? "DELETE" : "POST";
            await fetch("/api/watchlist", {
              method,
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ mediaId }),
            });
            setInWatchlist(!inWatchlist);
            setLoadingWatchlist(false);
          }}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900 disabled:opacity-60"
          disabled={loadingWatchlist}
        >
          {inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
        </button>
      </div>

      {/* Genres */}
      {genres?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {genres.map((g) => (
            <span
              key={g.GenreID}
              className="rounded-full border border-neutral-700 px-3 py-1 text-sm opacity-90"
            >
              {g.Name}
            </span>
          ))}
        </div>
      )}

      {/* Directors */}
      {directors.length > 0 && (
        <section>
          <h2 className="text-xl font-medium mb-2">
            Director{directors.length > 1 ? "s" : ""}
          </h2>
          <div className="flex flex-wrap gap-2">
            {directors.map((p) => (
              <Link
                key={p.PersonID}
                href={`/person/${p.PersonID}`}
                className="rounded-full border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
              >
                {p.Name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Producers */}
      {producers.length > 0 && (
        <section>
          <h2 className="text-xl font-medium mb-2">
            Producer{producers.length > 1 ? "s" : ""}
          </h2>
          <div className="flex flex-wrap gap-2">
            {producers.map((p) => (
              <Link
                key={p.PersonID}
                href={`/person/${p.PersonID}`}
                className="rounded-full border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
              >
                {p.Name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Cast */}
      {cast.length > 0 && (
        <section>
          <h2 className="text-xl font-medium mb-2">Cast</h2>
          <div className="flex flex-wrap gap-2">
            {cast.map((p) => (
              <Link
                key={p.PersonID}
                href={`/person/${p.PersonID}`}
                className="rounded-full border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
              >
                {p.Name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Episodes */}
      {episodes.length > 0 && (
        <section>
          <h2 className="text-xl font-medium mb-2">Episodes</h2>
          <ul className="space-y-2">
            {episodes.map((ep) => (
              <li key={ep.EpisodeID} className="rounded-xl border border-neutral-800 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">
                      {ep.SeasonNumber ? `S${ep.SeasonNumber} · ` : ""}
                      {ep.EpisodeNumber ? `E${ep.EpisodeNumber} — ` : ""}
                      {ep.EpisodeTitle}
                    </div>
                    <div className="text-sm opacity-70">
                      {Math.round(ep.DurationSeconds / 60)} min
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="rounded-md border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
                      onClick={() =>
                        recordProgress(ep.EpisodeID, Math.floor(ep.DurationSeconds * 0.1))
                      }
                    >
                      Mark 10%
                    </button>
                    <button
                      className="rounded-md border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
                      onClick={() =>
                        recordProgress(ep.EpisodeID, Math.floor(ep.DurationSeconds * 0.5))
                      }
                    >
                      Mark 50%
                    </button>
                    <button
                      className="rounded-md border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
                      onClick={() =>
                        recordProgress(ep.EpisodeID, ep.DurationSeconds - 1)
                      }
                    >
                      Mark Finished
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

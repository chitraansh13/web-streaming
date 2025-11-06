"use client";

import { use } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";

type MediaDetail = {
  media: any;
  genres: { GenreID: number; Name: string }[];
  people: { PersonID: number; Name: string; RoleName: string }[];
};

export default function MediaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params); // ✅ unwrap the params Promise properly
  const mediaId = Number(id);
  const [data, setData] = useState<MediaDetail | null>(null);

  useEffect(() => {
    fetch(`/api/media/${mediaId}`)
      .then((r) => r.json())
      .then(setData);
  }, [mediaId]);

  if (!data) return <div>Loading…</div>;

  const { media, genres, people } = data;
  const cast = people.filter((p) => p.RoleName === "Actor");
  const directors = people.filter((p) => p.RoleName === "Director");
  const producers = people.filter((p) => p.RoleName === "Producer");

  return (
    <div className="space-y-6">
      <div className="flex items-baseline gap-3">
        <h1 className="text-3xl font-semibold">{media.Title}</h1>
        <span className="opacity-70">
          {media.ReleaseYear ? `(${media.ReleaseYear})` : ""}
          {media.MediaType ? ` • ${media.MediaType}` : ""}
          {media.ParentalRating ? ` • ${media.ParentalRating}` : ""}
        </span>
      </div>

      {media.Synopsis && <p className="opacity-90">{media.Synopsis}</p>}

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

      {directors.length > 0 && (
        <section>
          <h2 className="text-xl font-medium mb-2">Director{directors.length > 1 ? "s" : ""}</h2>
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

      {producers.length > 0 && (
        <section>
          <h2 className="text-xl font-medium mb-2">Producer{producers.length > 1 ? "s" : ""}</h2>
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
    </div>
  );
}

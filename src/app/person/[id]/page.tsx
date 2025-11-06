"use client";

import { use } from "react";
import { useEffect, useMemo, useState } from "react";
import MediaCard from "@/app/(components)/MediaCard";

type Person = {
  PersonID: number;
  Name: string;
  Bio: string | null;
  Birthdate: string | null;
};

type Row = {
  MediaID: number;
  Title: string;
  ReleaseYear: number | null;
  RoleName: string;
};

type Rec = {
  MediaID: number;
  Title: string;
  ReleaseYear: number | null;
  MediaType?: string;
  AverageRating?: number | null;
  RelevanceScore?: number | null;
};

export default function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const personId = Number(id);

  const [person, setPerson] = useState<Person | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [roleFilter, setRoleFilter] = useState<
    "All" | "Actor" | "Director" | "Producer"
  >("All");

  const [recs, setRecs] = useState<Rec[] | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const personRes = await fetch(`/api/person/${personId}`);
        const personData = await personRes.json();
        if (!personData.error) setPerson(personData);

        const mediaRes = await fetch(`/api/person/${personId}/media`);
        const mediaData = await mediaRes.json();
        setRows(Array.isArray(mediaData) ? mediaData : []);
      } catch (err) {
        console.error("Error loading person:", err);
        setRows([]);
      }
    }
    load();
  }, [personId]);

  const filtered = useMemo<Row[]>(() => {
    if (!Array.isArray(rows)) return [];
    if (roleFilter === "All") return rows;
    return rows.filter((r) => r.RoleName === roleFilter);
  }, [rows, roleFilter]);

  const mediaList =
    Array.isArray(filtered) &&
    filtered.map((r) => ({
      MediaID: r.MediaID,
      Title: r.Title,
      ReleaseYear: r.ReleaseYear,
    }));

  async function loadRecs() {
    setLoadingRecs(true);
    try {
      const res = await fetch(
        `/api/recommendations/likePerson?personId=${personId}&role=${roleFilter}`
      );
      const json = await res.json();
      setRecs(Array.isArray(json) ? json : []);
    } catch (e) {
      console.error("recs error", e);
      setRecs([]);
    } finally {
      setLoadingRecs(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-semibold">
            {person?.Name || "Loading..."}
          </h1>
          {person?.Birthdate && (
            <p className="opacity-70 text-sm">
              Born: {new Date(person.Birthdate).toLocaleDateString()}
            </p>
          )}
          {person?.Bio && (
            <p className="mt-2 opacity-90 max-w-2xl">{person.Bio}</p>
          )}
        </div>

        <div className="flex gap-2">
          {(["All", "Actor", "Director", "Producer"] as const).map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`rounded-full border px-3 py-1 text-sm ${
                roleFilter === role
                  ? "border-neutral-200"
                  : "border-neutral-700 opacity-80"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <p className="opacity-80 text-sm">
        Showing {filtered.length} title
        {filtered.length !== 1 ? "s" : ""}{" "}
        {roleFilter !== "All" ? `as ${roleFilter}` : ""}.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.isArray(mediaList) &&
          mediaList.map((m) => <MediaCard key={m.MediaID} media={m} />)}
      </div>

      <div className="pt-4">
        <button
          onClick={loadRecs}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900"
        >
          {loadingRecs
            ? "Finding similar titles…"
            : `Recommend like ${person?.Name ?? "this person"} (${roleFilter})`}
        </button>
      </div>

      {Array.isArray(recs) && (
        <div className="space-y-3">
          <h2 className="text-xl font-medium mt-4">Recommended</h2>
          {recs.length === 0 ? (
            <p className="opacity-70 text-sm">No matches found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recs.map((r) => (
                <MediaCard
                  key={r.MediaID}
                  media={{
                    MediaID: r.MediaID,
                    Title: r.Title,
                    ReleaseYear: r.ReleaseYear,
                    MediaType: r.MediaType,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

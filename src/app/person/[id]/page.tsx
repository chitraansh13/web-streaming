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

  useEffect(() => {
    async function load() {
      try {
        const personRes = await fetch(`/api/person/${personId}`);
        const personData = await personRes.json();
        if (!personData.error) setPerson(personData);

        const mediaRes = await fetch(`/api/person/${personId}/media`);
        const mediaData = await mediaRes.json();

        // ✅ Always ensure an array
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
    </div>
  );
}

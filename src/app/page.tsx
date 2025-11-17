"use client";

import { useEffect, useState } from "react";
import HomeHero from "./(components)/HomeHero";
import CarouselRow from "./(components)/CarouselRow";

type Media = Record<string, any>;

type HomeData = {
  featured?: Media | null;
  recommended?: Media[];
  continueWatching?: Media[];
  topRated?: Media[];
  byGenre?: Record<string, Media[]>;
};

function normalizeHomePayload(raw: any): HomeData {
  // If the API returns top-level fields already, use them (best case)
  if (raw && (raw.featured || raw.recommended || raw.topRated || raw.byGenre)) {
    return {
      featured: raw.featured ?? null,
      recommended: Array.isArray(raw.recommended) ? raw.recommended : [],
      continueWatching: Array.isArray(raw.continueWatching) ? raw.continueWatching : [],
      topRated: Array.isArray(raw.topRated) ? raw.topRated : [],
      byGenre: raw.byGenre && typeof raw.byGenre === "object" ? raw.byGenre : {},
    };
  }

  // If API returns { rows: {...} } or other shapes, try to auto-map common keys
  // Try to pick reasonable fields if present
  return {
    featured: raw.featured ?? raw.featuredMedia ?? null,
    recommended: raw.recommended ?? raw.recs ?? raw.results ?? [],
    continueWatching: raw.continueWatching ?? raw.continue ?? [],
    topRated: raw.topRated ?? raw.top ?? [],
    byGenre: raw.byGenre ?? raw.genres ?? {},
  };
}

export default function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/home", { cache: "no-store" });
        const json = await res.json();
        // debug: show a sample so we can inspect keys in browser console
        console.log("HOME RAW:", json);
        const normalized = normalizeHomePayload(json);
        console.log("HOME NORMALIZED SAMPLE:", {
          featured: normalized.featured,
          sampleRecommended: (normalized.recommended && normalized.recommended[0]) ?? null,
        });
        if (!active) return;
        setData(normalized);
      } catch (e) {
        console.error("Failed to fetch /api/home", e);
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-[48vh] min-h-[360px] w-full rounded-2xl bg-neutral-800 animate-pulse" />
        {[...Array(3)].map((_, i) => (
          <div key={i}>
            <div className="h-5 w-40 bg-neutral-800 rounded mb-3" />
            <div className="flex gap-3">
              {[...Array(6)].map((__, j) => (
                <div
                  key={j}
                  className="w-48 h-72 rounded-lg bg-neutral-800 animate-pulse"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!data) return <div>No content.</div>;

  return (
    <div className="space-y-6">
      <HomeHero hero={data.featured ?? null} />

      {data.recommended && data.recommended.length > 0 && (
        <CarouselRow title="Because you liked" items={data.recommended} />
      )}

      {data.continueWatching && data.continueWatching.length > 0 && (
        <CarouselRow title="Continue Watching" items={data.continueWatching} compact />
      )}

      {data.topRated && data.topRated.length > 0 && (
        <CarouselRow title="Top Rated" items={data.topRated} />
      )}

      {data.byGenre &&
        Object.entries(data.byGenre).map(([name, items]) =>
          Array.isArray(items) && items.length > 0 ? (
            <CarouselRow key={name} title={name} items={items} compact />
          ) : null
        )}
    </div>
  );
}
  
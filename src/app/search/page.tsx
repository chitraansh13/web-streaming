"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    const id = setTimeout(async () => {
      if (!q) return setResults([]);
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      setResults(json);
    }, 250);
    return () => clearTimeout(id);
  }, [q]);

  const linkFor = (r: any) => {
    if (r.ResultType === "Media") return `/media/${r.ResultID}`;
    if (r.ResultType === "Person") return `/person/${r.ResultID}`;
    // Studio page not built yet; keep as plain text for now
    return null;
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Search</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search movies, people, studios..."
        className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2"
      />
      <ul className="mt-4 divide-y divide-neutral-800">
        {results.map((r) => {
          const href = linkFor(r);
          return (
            <li key={`${r.ResultType}-${r.ResultID}`} className="py-3">
              <div className="text-sm opacity-70">{r.ResultType}</div>
              {href ? (
                <Link href={href} className="text-lg hover:underline">
                  {r.ResultName}
                </Link>
              ) : (
                <div className="text-lg">{r.ResultName}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

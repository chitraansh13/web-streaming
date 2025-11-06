"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function HomePage() {
  const [recs, setRecs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/recommendations?userId=1")
      .then((res) => res.json())
      .then((data) => setRecs(data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Recommendations</h1>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {recs.map((r) => (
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

"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface RatingWidgetProps {
  mediaId: number;
  onRated?: (score: number) => void;
}

export default function RatingWidget({ mediaId, onRated }: RatingWidgetProps) {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id ?? null;

  const [myScore, setMyScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch user’s current rating
  useEffect(() => {
    if (!userId) {
      setMyScore(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`/api/rate?mediaId=${mediaId}`)
      .then((r) => r.json())
      .then((data) => {
        setMyScore(data?.Score ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [mediaId, userId]);

  async function handleRate(score: number) {
    if (!userId) {
      alert("Please sign in to rate this title.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/rate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mediaId, score }),
      });
      if (res.ok) {
        setMyScore(score);
        onRated?.(score);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="text-sm opacity-70">Loading rating…</div>;

  return (
    <div className="flex items-center gap-2 mt-4">
      <span className="text-sm opacity-80">
        {userId ? "Your rating:" : "Sign in to rate:"}
      </span>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          disabled={submitting || !userId}
          onClick={() => handleRate(n)}
          className={`rounded-md border px-2 py-1 text-sm transition ${
            myScore === n
              ? "border-neutral-200 bg-neutral-900"
              : "border-neutral-700 opacity-80 hover:bg-neutral-900"
          } ${!userId ? "opacity-50 cursor-not-allowed" : ""}`}
          title={userId ? `Set rating to ${n}` : "Sign in to rate"}
        >
          {n}
        </button>
      ))}
      {myScore && <span className="text-sm opacity-80">({myScore}/5)</span>}
    </div>
  );
}

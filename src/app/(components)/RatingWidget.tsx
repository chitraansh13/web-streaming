"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Star } from "lucide-react";

interface RatingWidgetProps {
  mediaId: number;
  onRated?: (score: number) => void;
}

export default function RatingWidget({ mediaId, onRated }: RatingWidgetProps) {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id ?? null;

  const [myScore, setMyScore] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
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
      .then((r) => (r.ok ? r.json() : null))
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
    <div className="flex items-center gap-2 mt-3">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={24}
          className={`cursor-pointer transition-transform duration-200 ${
            (hovered ?? myScore ?? 0) >= n
              ? "text-yellow-400 fill-yellow-400"
              : "text-neutral-600"
          } ${submitting ? "opacity-60 cursor-wait" : "hover:scale-110"}`}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(null)}
          onClick={() => handleRate(n)}
        />
      ))}
      {myScore ? (
        <span className="text-sm opacity-80">({myScore}/5)</span>
      ) : (
        <span className="text-sm opacity-70">Rate this</span>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";

type Media = {
  MediaID: number;
  Title?: string;
  ReleaseYear?: number | string | null;
  AverageRating?: number | string | null;
};

export default function MediaCard({ media }: { media: Media }) {
  const { MediaID, Title } = media;

  // Normalize values safely
  const year =
    media.ReleaseYear !== undefined && media.ReleaseYear !== null
      ? String(media.ReleaseYear)
      : "";

  // Try to coerce rating to number; check finiteness
  const rawRating = media.AverageRating;
  const ratingNum =
    rawRating === null || rawRating === undefined
      ? NaN
      : typeof rawRating === "number"
      ? rawRating
      : Number(rawRating);

  const hasRating = Number.isFinite(ratingNum);

  return (
    <Link
      href={`/media/${MediaID}`}
      className="
        group relative block
        w-[200px] h-[300px]
        rounded-lg overflow-hidden
        bg-neutral-800 border border-neutral-700
        hover:scale-105 transition-transform
      "
    >
      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

      {/* Info text */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-white font-semibold text-sm truncate">
          {Title ?? "Untitled"}
        </h3>
        <div className="flex justify-between text-xs text-neutral-300 mt-1">
          <span>{year}</span>
          {hasRating ? <span>★ {ratingNum.toFixed(1)}</span> : <span /> }
        </div>
      </div>
    </Link>
  );
}

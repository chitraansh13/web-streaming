"use client";

import { useRef } from "react";
import RowCard from "./RowCard";

type Item = {
  MediaID: number;
  Title: string;
  ReleaseYear?: number | null;
  MediaType?: string | null;
  AverageRating?: number | null;
};

export default function Row({
  title,
  items,
  subtitle,
  hrefBase = "/media",
}: {
  title: string;
  subtitle?: string;
  items: Item[];
  hrefBase?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  function scrollBy(dx: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dx, behavior: "smooth" });
  }

  if (!items || items.length === 0) return null;

  return (
    <section className="mt-8">
      <div className="px-1 flex items-end justify-between mb-2">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold">{title}</h2>
          {subtitle && <p className="text-xs opacity-70 mt-1">{subtitle}</p>}
        </div>
        <div className="hidden md:flex gap-2">
          <button
            onClick={() => scrollBy(-600)}
            className="h-8 w-8 grid place-items-center rounded-full border border-neutral-700 hover:bg-neutral-900"
            aria-label="Scroll left"
          >
            ‹
          </button>
          <button
            onClick={() => scrollBy(600)}
            className="h-8 w-8 grid place-items-center rounded-full border border-neutral-700 hover:bg-neutral-900"
            aria-label="Scroll right"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        className="group overflow-x-auto overflow-y-hidden scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent"
      >
        <div className="flex gap-3 md:gap-4 pr-6">
          {items.map((it) => (
            <RowCard
              key={it.MediaID}
              href={`${hrefBase}/${it.MediaID}`}
              title={it.Title}
              meta={[
                it.ReleaseYear ? String(it.ReleaseYear) : null,
                it.MediaType || null,
                it.AverageRating ? `★ ${Number(it.AverageRating).toFixed(1)}` : null,
              ]
                .filter(Boolean)
                .join(" • ")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

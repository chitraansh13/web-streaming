"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import MediaCard from "./MediaCard";

export default function CarouselRow({
  title,
  items,
}: {
  title: string;
  items: any[];
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (px: number) =>
    scroller.current?.scrollBy({ left: px, behavior: "smooth" });

  if (!items?.length) return null;

  return (
    <section className="mb-10">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <div className="hidden md:flex gap-2">
          <button
            onClick={() => scrollBy(-600)}
            className="rounded-full border border-neutral-700 bg-neutral-800 px-2 py-1 hover:bg-neutral-700"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scrollBy(600)}
            className="rounded-full border border-neutral-700 bg-neutral-800 px-2 py-1 hover:bg-neutral-700"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        className="flex gap-4 overflow-x-auto scrollbar-hide pr-2"
      >
        {items.map((media) => (
          <MediaCard key={media.MediaID} media={media} />
        ))}
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";

export default function RowCard({
  href,
  title,
  meta,
}: {
  href: string;
  title: string;
  meta?: string;
}) {
  // Faux poster look using gradient + title overlay
  return (
    <Link
      href={href}
      className="relative aspect-video w-[60vw] xs:w-[52vw] sm:w-[36vw] md:w-[28vw] lg:w-[22vw] xl:w-[18vw] 2xl:w-[16vw] 
                 rounded-lg overflow-hidden bg-neutral-900 border border-neutral-800 
                 hover:border-neutral-600 hover:shadow-[0_12px_40px_-20px_rgba(255,255,255,0.3)]
                 transition-all duration-300 hover:-translate-y-1"
    >
      {/* Poster background substitute */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(140deg, rgba(255,255,255,0.06) 0%, rgba(70,70,70,0.1) 40%, rgba(0,0,0,0.8) 100%)",
        }}
      />
      {/* Title overlay */}
      <div className="absolute inset-x-0 bottom-0 p-3 bg-linear-to-t from-black/70 to-transparent">
        <div className="text-sm md:text-base font-medium leading-tight line-clamp-2">
          {title}
        </div>
        {meta && <div className="text-[10px] md:text-xs opacity-70 mt-0.5">{meta}</div>}
      </div>
    </Link>
  );
}

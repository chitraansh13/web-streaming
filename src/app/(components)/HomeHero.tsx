"use client";

import Link from "next/link";

type Hero = {
  MediaID: number;
  Title: string;
  Synopsis?: string | null;
};

export default function HomeHero({ hero }: { hero: Hero | null }) {
  if (!hero) return null;

  return (
    <div className="relative mb-10 h-[48vh] min-h-[360px] w-full overflow-hidden rounded-2xl border border-white/10">
      {/* Cinematic gradients only */}
      <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_20%_0%,rgba(239,68,68,0.30),transparent),radial-gradient(60%_80%_at_100%_10%,rgba(59,130,246,0.26),transparent),radial-gradient(70%_80%_at_50%_100%,rgba(16,185,129,0.20),transparent)]" />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

      <div className="relative z-10 h-full p-6 md:p-10 flex flex-col justify-end max-w-[60%]">
        <h1 className="text-3xl md:text-5xl font-extrabold drop-shadow">{hero.Title}</h1>
        {hero.Synopsis && (
          <p className="mt-3 text-sm md:text-base text-white/85 line-clamp-3">
            {hero.Synopsis}
          </p>
        )}
        <div className="mt-5 flex gap-3">
          <Link
            href={`/media/${hero.MediaID}`}
            className="rounded-lg bg-white text-black px-4 py-2 font-semibold hover:bg-neutral-200"
          >
            Play
          </Link>
          <Link
            href={`/media/${hero.MediaID}`}
            className="rounded-lg bg-white/15 text-white px-4 py-2 font-semibold hover:bg-white/25 border border-white/20"
          >
            More Info
          </Link>
        </div>
      </div>
    </div>
  );
}

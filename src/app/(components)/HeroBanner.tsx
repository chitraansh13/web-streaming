"use client";

type HeroProps = {
  item: {
    MediaID: number;
    Title: string;
    Synopsis?: string | null;
    ReleaseYear?: number | null;
    MediaType?: string | null;
    ParentalRating?: string | null;
  } | null;
};

export default function HeroBanner({ item }: HeroProps) {
  if (!item) return null;

  return (
    <section className="relative w-full h-[56vh] min-h-[380px] max-h-[720px] overflow-hidden rounded-b-2xl">
      {/* Faux poster background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 30% 20%, rgba(255,255,255,0.06) 0%, rgba(20,20,20,0.2) 40%, rgba(10,10,10,0.9) 100%)",
        }}
      />
      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] bg-size-[24px_24px]" />
      {/* Gradient bottom fade */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-neutral-950 to-transparent" />

      {/* Content */}
      <div className="relative h-full flex items-end">
        <div className="px-6 md:px-10 lg:px-16 pb-10 max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
            {item.Title}
          </h1>
          {(item.Synopsis || item.ReleaseYear || item.MediaType || item.ParentalRating) && (
            <p className="mt-3 text-sm md:text-base opacity-80 line-clamp-3">
              {item.Synopsis}
            </p>
          )}
          <div className="mt-4 flex gap-3 text-xs md:text-sm opacity-80">
            {item.ReleaseYear ? <span>{item.ReleaseYear}</span> : null}
            {item.MediaType ? <span>• {item.MediaType}</span> : null}
            {item.ParentalRating ? <span>• {item.ParentalRating}</span> : null}
          </div>
          <div className="mt-6 flex gap-3">
            <a
              href={`/media/${item.MediaID}`}
              className="rounded-md bg-neutral-100 text-neutral-900 px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              ▶ Play
            </a>
            <a
              href={`/media/${item.MediaID}`}
              className="rounded-md bg-neutral-800/70 border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
            >
              More Info
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

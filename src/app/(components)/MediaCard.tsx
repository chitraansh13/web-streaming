import Link from "next/link";

export default function MediaCard({ media }: { media: any }) {
  return (
    <Link
      href={`/media/${media.MediaID}`}
      className="block rounded-xl border border-neutral-800 p-4 hover:bg-neutral-900 transition"
    >
      <div className="text-lg">{media.Title}</div>
      <div className="text-sm opacity-70">
        {media.ReleaseYear ?? ""} {media.MediaType ? `• ${media.MediaType}` : ""}
      </div>
    </Link>
  );
}

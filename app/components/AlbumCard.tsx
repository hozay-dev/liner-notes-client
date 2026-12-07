import Link from "next/link";
import type { Album, AlbumStats } from "../types";
import { bigArtwork, formatYear } from "../services/format";
import Stars from "./Stars";

// the whole card is the link so its easy to tap
export default function AlbumCard({ album, stats, from }: { album: Album; stats?: AlbumStats; from?: string }) {
  const href = "/details/" + album._id + (from ? "?from=" + encodeURIComponent(from) : "");
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-card hover:border-ink"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bigArtwork(album.artworkUrl, 300)}
        alt={"Cover of " + album.title}
        width={300}
        height={300}
        loading="lazy"
        className="aspect-square w-full object-cover"
      />
      <div className="flex flex-1 flex-col p-3">
        <p className="line-clamp-2 font-bold leading-snug group-hover:text-label">{album.title}</p>
        <p className="mt-0.5 truncate text-sm text-muted">{album.artist}</p>
        <p className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm text-muted">
          <span>{formatYear(album.releaseDate)}</span>
          {stats && stats.reviewCount > 0 && (
            <span className="flex items-center gap-1">
              <Stars rating={stats.avgRating} />
              <span>({stats.reviewCount})</span>
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}

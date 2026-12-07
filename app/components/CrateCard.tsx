import Link from "next/link";
import type { Crate } from "../types";
import { bigArtwork, fullName } from "../services/format";

export default function CrateCard({ crate, href }: { crate: Crate; href?: string }) {
  const covers = crate.items.filter((item) => item.album).slice(0, 4);
  return (
    <Link
      href={href || "/crates/" + crate._id}
      className="group flex flex-col rounded-lg border border-line bg-card p-4 hover:border-ink"
    >
      <div className="mb-3 grid grid-cols-4 gap-1">
        {covers.map((item) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.album._id}
            src={bigArtwork(item.album.artworkUrl, 200)}
            alt={"Cover of " + item.album.title}
            width={100}
            height={100}
            className="aspect-square w-full rounded object-cover"
          />
        ))}
        {covers.length === 0 && <div className="col-span-4 rounded bg-paper py-6 text-center text-sm text-muted">No albums yet</div>}
      </div>
      <p className="font-bold leading-snug group-hover:text-label">
        {crate.title}
        {!crate.published && <span className="ml-2 rounded bg-paper px-2 py-0.5 text-xs font-semibold text-muted">Draft</span>}
      </p>
      <p className="mt-1 text-sm text-muted">
        {crate.items.length} {crate.items.length === 1 ? "album" : "albums"}
        {crate.curator && crate.curator.username ? " picked by " + fullName(crate.curator) : ""}
      </p>
      {crate.description && <p className="mt-2 line-clamp-2 text-sm">{crate.description}</p>}
    </Link>
  );
}

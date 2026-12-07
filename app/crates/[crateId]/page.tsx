"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "../../context/Session";
import * as cratesClient from "../../services/crates";
import { bigArtwork, formatDate, formatYear, fullName } from "../../services/format";
import type { Crate } from "../../types";
import Avatar from "../../components/Avatar";
import StateMessage, { Loading } from "../../components/StateMessage";
import { btnGhost } from "../../components/ui";

export default function CratePage() {
  const { crateId } = useParams<{ crateId: string }>();
  const { currentUser } = useSession();
  const [crate, setCrate] = useState<Crate | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    cratesClient.findCrateById(crateId).then(setCrate).catch(() => setMissing(true));
  }, [crateId, currentUser]);
  if (missing && !crate) {
    return <StateMessage title="We couldnt find that crate">It might be a draft or it was deleted.</StateMessage>;
  }
  if (!crate) return <Loading what="crate" />;
  const items = crate.items.filter((item) => item.album);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/crates" className="font-semibold text-label underline">
        ← All crates
      </Link>
      <h1 className="mt-3 break-words text-3xl sm:text-4xl">{crate.title}</h1>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <Link href={"/profile/" + crate.curator._id} className="flex items-center gap-2 rounded-md py-1 pr-2 hover:bg-line/50">
          <Avatar user={crate.curator} size={32} />
          <span>
            Picked by <span className="font-bold underline">{fullName(crate.curator)}</span>
          </span>
        </Link>
        <p className="text-sm text-muted">
          {!crate.published && "Draft · "}Updated {formatDate(crate.updatedAt)}
        </p>
      </div>
      {crate.description && <p className="mt-4 text-lg">{crate.description}</p>}
      {currentUser?._id === crate.curator._id && (
        <Link href={"/studio/" + crate._id} className={btnGhost + " mt-4"}>
          Edit this crate in the studio
        </Link>
      )}
      {items.length === 0 ? (
        <p className="mt-6 text-muted">This crate is empty for now.</p>
      ) : (
        <ol className="mt-6 flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={item.album._id}>
              <Link href={"/details/" + item.album._id} className="group flex items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft transition hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-lift sm:gap-4">
                <span className="w-6 shrink-0 text-right text-lg font-extrabold tabular-nums text-muted">{index + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bigArtwork(item.album.artworkUrl, 200)} alt={"Cover of " + item.album.title} width={80} height={80} className="h-16 w-16 shrink-0 rounded-lg object-cover sm:h-20 sm:w-20" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug group-hover:text-label">{item.album.title}</span>
                  <span className="block text-sm text-muted">
                    {item.album.artist} · {formatYear(item.album.releaseDate)}
                  </span>
                  {item.note && <span className="mt-1 block break-words">{item.note}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

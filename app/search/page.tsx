"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as itunes from "../services/itunes";
import * as albumsClient from "../services/albums";
import type { Album, AlbumStats } from "../types";
import SearchForm from "../components/SearchForm";
import AlbumCard from "../components/AlbumCard";
import StateMessage, { Loading } from "../components/StateMessage";

const EXAMPLES = ["Frank Ocean", "Rumours", "Bad Bunny", "Kind of Blue", "SZA", "Willie Colón"];

function Search() {
  const searchParams = useSearchParams();
  const criteria = (searchParams.get("criteria") || "").trim();
  const [albums, setAlbums] = useState<Album[] | null>(null);
  const [stats, setStats] = useState<Record<string, AlbumStats>>({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // the search runs off the url, so a reload shows the same results
  useEffect(() => {
    if (!criteria) return;
    let cancelled = false;
    setAlbums(null);
    setFailed(false);
    itunes
      .searchAlbums(criteria)
      .then((results) => {
        if (cancelled) return;
        setAlbums(results);
        // adds our own ratings on top of what itunes sent back
        albumsClient
          .findStats(results.map((album) => album._id))
          .then((found) => !cancelled && setStats(found))
          .catch(() => {});
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [criteria, attempt]);

  return (
    <div>
      <h1 className="text-3xl">Search albums</h1>
      <p className="mb-4 mt-1 text-muted">Results come from the iTunes catalog. Ratings and note counts are from people here.</p>
      <SearchForm key={criteria} initial={criteria} />
      {!criteria && (
        <div className="mt-8">
          <p className="font-semibold">Not sure where to start? Try one of these</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <Link
                  href={"/search?criteria=" + encodeURIComponent(example)}
                  className="block rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold shadow-soft hover:border-ink/40"
                >
                  {example}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {criteria && failed && (
        <div className="mt-8">
          <StateMessage title="The search didnt go through" onRetry={() => setAttempt(attempt + 1)}>
            iTunes didnt answer. Check your connection and try again.
          </StateMessage>
        </div>
      )}
      {criteria && !failed && albums === null && <Loading what={"albums for " + criteria} />}
      {criteria && albums && albums.length === 0 && (
        <div className="mt-8">
          <StateMessage title={"Nothing found for " + criteria}>
            Check the spelling or try just the artist name.
          </StateMessage>
        </div>
      )}
      {criteria && albums && albums.length > 0 && (
        <>
          <p className="mb-3 mt-6 text-muted" aria-live="polite">
            {albums.length} {albums.length === 1 ? "album" : "albums"} for <span className="font-semibold text-ink">{criteria}</span>
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {albums.map((album) => (
              <AlbumCard key={album._id} album={album} stats={stats[album._id]} from={criteria} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<Loading what="search" />}>
      <Search />
    </Suspense>
  );
}

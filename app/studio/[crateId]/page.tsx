"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "../../context/Session";
import * as cratesClient from "../../services/crates";
import * as itunes from "../../services/itunes";
import { errorMessage } from "../../services/http";
import { bigArtwork, formatYear } from "../../services/format";
import type { Album, Crate, CrateItem } from "../../types";
import RequireRole from "../../components/RequireRole";
import StateMessage, { Loading } from "../../components/StateMessage";
import { btn, btnGhost, btnSmall, card, errorBox, input, label } from "../../components/ui";

function CrateEditor() {
  const { crateId } = useParams<{ crateId: string }>();
  const { currentUser } = useSession();
  const [crate, setCrate] = useState<Crate | null>(null);
  const [missing, setMissing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<Album[] | null>(null);
  const [searching, setSearching] = useState(false);
  const show = (updated: Crate) => {
    setCrate(updated);
    setTitle(updated.title);
    setDescription(updated.description || "");
  };
  useEffect(() => {
    cratesClient.findCrateById(crateId).then(show).catch(() => setMissing(true));
  }, [crateId]);
  if (missing) return <StateMessage title="We couldnt find that crate">It might have been deleted.</StateMessage>;
  if (!crate) return <Loading what="crate" />;
  if (currentUser && crate.curator._id !== currentUser._id) {
    return <StateMessage title="This crate belongs to someone else">You can only edit crates you made.</StateMessage>;
  }
  const items = crate.items.filter((item) => item.album);
  const run = async (action: () => Promise<Crate>, done: string) => {
    try {
      show(await action());
      setError("");
      setMessage(done);
    } catch (problem) {
      setMessage("");
      setError(errorMessage(problem));
    }
  };
  const saveInfo = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("A crate needs a title");
      return;
    }
    run(() => cratesClient.updateCrate(crate._id, { title, description }), "Saved");
  };
  const saveItems = (next: CrateItem[], done: string) => run(() => cratesClient.updateCrate(crate._id, { items: next }), done);
  const move = (index: number, by: number) => {
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(index + by, 0, moved);
    saveItems(next, "Order saved");
  };
  const setNote = (index: number, note: string) => {
    const next = items.map((item, position) => (position === index ? { ...item, note } : item));
    setCrate({ ...crate, items: next });
  };
  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!term.trim()) return;
    setSearching(true);
    try {
      setResults((await itunes.searchAlbums(term)).slice(0, 8));
    } catch {
      setResults([]);
    }
    setSearching(false);
  };
  return (
    <div className="flex flex-col gap-8">
      <Link href="/studio" className="font-semibold text-label underline">
        ← Back to the studio
      </Link>
      <form onSubmit={saveInfo} className={card + " flex flex-col gap-4"} noValidate>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl">Edit crate</h1>
          <span className={"rounded-full border px-3 py-1 text-sm font-semibold " + (crate.published ? "border-gold text-gold" : "border-line text-muted")}>
            {crate.published ? "Published" : "Draft"}
          </span>
        </div>
        <div>
          <label htmlFor="title" className={label}>Title</label>
          <input id="title" className={input} placeholder="Crate title" value={title} onChange={(event) => setTitle(event.target.value)} />
        </div>
        <div>
          <label htmlFor="description" className={label}>Description</label>
          <textarea id="description" rows={2} className={input} placeholder="A sentence people see before they open it" value={description} onChange={(event) => setDescription(event.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={btn}>
            Save title and description
          </button>
          <button type="button" className={btnGhost} onClick={() => run(() => cratesClient.updateCrate(crate._id, { published: !crate.published }), crate.published ? "Back to draft" : "Published")}>
            {crate.published ? "Unpublish" : "Publish"}
          </button>
          {crate.published && (
            <Link href={"/crates/" + crate._id} className={btnGhost}>
              View the public page
            </Link>
          )}
          {message && <p className="text-sm font-semibold" role="status">{message}</p>}
        </div>
        {error && <p className={errorBox} role="alert">{error}</p>}
      </form>

      <section aria-labelledby="items-h">
        <h2 id="items-h" className="mb-3 text-xl">Albums in this crate ({items.length})</h2>
        {items.length === 0 ? (
          <p className="text-muted">Empty so far. Search below to add the first album.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {items.map((item, index) => (
              <li key={item.album._id} className={card + " flex flex-col gap-3 sm:flex-row sm:items-center"}>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="w-6 shrink-0 text-right font-extrabold tabular-nums text-muted">{index + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={bigArtwork(item.album.artworkUrl, 200)} alt={"Cover of " + item.album.title} width={56} height={56} className="h-14 w-14 shrink-0 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{item.album.title}</p>
                    <p className="truncate text-sm text-muted">{item.album.artist}</p>
                    <label htmlFor={"note-" + item.album._id} className="sr-only">Note for {item.album.title}</label>
                    <input
                      id={"note-" + item.album._id}
                      className={input + " mt-2"}
                      placeholder="Why is it in here?"
                      value={item.note || ""}
                      onChange={(event) => setNote(index, event.target.value)}
                      onBlur={() => saveItems(items, "Note saved")}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className={btnSmall} onClick={() => move(index, -1)} disabled={index === 0} aria-label={"Move " + item.album.title + " up"}>
                    ↑ Up
                  </button>
                  <button className={btnSmall} onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={"Move " + item.album.title + " down"}>
                    ↓ Down
                  </button>
                  <button className={btnSmall + " text-label-dark"} onClick={() => run(() => cratesClient.removeAlbumFromCrate(crate._id, item.album._id), "Removed")} aria-label={"Remove " + item.album.title}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="add-h" className={card}>
        <h2 id="add-h" className="text-xl">Add an album</h2>
        <form onSubmit={search} className="mt-3 flex flex-col gap-2 sm:flex-row" role="search">
          <label htmlFor="album-search" className="sr-only">Search iTunes for an album</label>
          <input id="album-search" className={input + " sm:flex-1"} placeholder="Album or artist" value={term} onChange={(event) => setTerm(event.target.value)} />
          <button type="submit" className={btn} disabled={searching}>
            {searching ? "Searching..." : "Search"}
          </button>
        </form>
        {results && results.length === 0 && <p className="mt-3 text-muted">Nothing found, try a different spelling.</p>}
        {results && results.length > 0 && (
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {results.map((album) => {
              const already = items.some((item) => item.album._id === album._id);
              return (
                <li key={album._id} className="flex items-center gap-3 rounded-md border border-line bg-paper p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={album.artworkUrl} alt={"Cover of " + album.title} width={48} height={48} className="h-12 w-12 shrink-0 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{album.title}</p>
                    <p className="truncate text-sm text-muted">
                      {album.artist} · {formatYear(album.releaseDate)}
                    </p>
                  </div>
                  <button className={btnSmall} disabled={already} onClick={() => run(() => cratesClient.addAlbumToCrate(crate._id, album, ""), "Added " + album.title)}>
                    {already ? "Added" : "Add"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function CrateEditorPage() {
  return (
    <RequireRole role="CURATOR">
      <CrateEditor />
    </RequireRole>
  );
}

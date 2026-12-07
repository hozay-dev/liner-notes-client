"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../../context/Session";
import * as itunes from "../../services/itunes";
import * as albumsClient from "../../services/albums";
import * as reviewsClient from "../../services/reviews";
import * as cratesClient from "../../services/crates";
import * as usersClient from "../../services/users";
import { errorMessage } from "../../services/http";
import { bigArtwork, formatReleaseDate, formatDuration, formatPrice } from "../../services/format";
import type { Album, AlbumStats, Crate, Review, Track } from "../../types";
import ReviewItem from "../../components/ReviewItem";
import CrateCard from "../../components/CrateCard";
import Stars from "../../components/Stars";
import StateMessage, { Loading } from "../../components/StateMessage";
import { btn, btnGhost, btnSmall, card, errorBox, input, label, sectionTitle } from "../../components/ui";

function Details() {
  const { albumId } = useParams<{ albumId: string }>();
  const from = useSearchParams().get("from");
  const router = useRouter();
  const { currentUser } = useSession();
  const [album, setAlbum] = useState<Album | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const [stats, setStats] = useState<AlbumStats>({ reviewCount: 0, avgRating: 0, saveCount: 0 });
  const [saved, setSaved] = useState(false);
  const [myReview, setMyReview] = useState<Review | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [crates, setCrates] = useState<Crate[]>([]);
  const [myCrates, setMyCrates] = useState<Crate[]>([]);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [formError, setFormError] = useState("");
  const [crateId, setCrateId] = useState("");
  const [crateNote, setCrateNote] = useState("");
  const [crateMessage, setCrateMessage] = useState("");
  const loginHref = "/login?next=" + encodeURIComponent("/details/" + albumId);

  // the album itself comes from itunes
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    itunes
      .findAlbumById(albumId)
      .then((found) => {
        if (cancelled) return;
        if (!found) {
          setStatus("missing");
          return;
        }
        setAlbum(found.album);
        setTracks(found.tracks);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("failed"));
    return () => {
      cancelled = true;
    };
  }, [albumId, attempt]);

  // everything people here said about it comes from our server
  const loadLocal = useCallback(async () => {
    const [local, albumReviews, albumCrates] = await Promise.all([
      albumsClient.findLocalAlbum(albumId),
      albumsClient.findReviewsForAlbum(albumId),
      albumsClient.findCratesForAlbum(albumId),
    ]);
    setStats(local);
    setSaved(local.saved);
    setMyReview(local.myReview);
    setRating(local.myReview ? local.myReview.rating : 0);
    setBody(local.myReview ? local.myReview.body : "");
    setReviews(albumReviews);
    setCrates(albumCrates);
  }, [albumId]);
  useEffect(() => {
    loadLocal().catch(() => {});
  }, [loadLocal, currentUser]);
  useEffect(() => {
    if (currentUser?.role === "CURATOR") {
      usersClient.findCratesForUser(currentUser._id).then((list) => {
        setMyCrates(list);
        if (list.length > 0) setCrateId(list[0]._id);
      });
    }
  }, [currentUser]);

  if (status === "loading") return <Loading what="album" />;
  if (status === "missing" || !album) {
    return status === "failed" ? (
      <StateMessage title="The album didnt load" onRetry={() => setAttempt(attempt + 1)}>
        iTunes didnt answer. Check your connection and try again.
      </StateMessage>
    ) : (
      <StateMessage title="We couldnt find that album">The link might be old or mistyped.</StateMessage>
    );
  }

  const toggleSave = async () => {
    if (!currentUser) {
      router.push(loginHref);
      return;
    }
    if (saved) {
      await albumsClient.unsaveAlbum(album._id);
    } else {
      await albumsClient.saveAlbum(album);
    }
    await loadLocal();
  };
  const submitNote = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentUser) {
      router.push(loginHref);
      return;
    }
    if (rating < 1) {
      setFormError("Pick a rating from 1 to 5 stars");
      return;
    }
    if (!body.trim()) {
      setFormError("Write at least a few words");
      return;
    }
    try {
      if (myReview) {
        await reviewsClient.updateReview(myReview._id, rating, body);
      } else {
        await albumsClient.createReview(album, rating, body);
      }
      setFormError("");
      await loadLocal();
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };
  const deleteNote = async (reviewId: string) => {
    await reviewsClient.deleteReview(reviewId);
    await loadLocal();
  };
  const addToCrate = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const crate = await cratesClient.addAlbumToCrate(crateId, album, crateNote);
      setCrateNote("");
      setCrateMessage("Added to " + crate.title);
      await loadLocal();
    } catch (error) {
      setCrateMessage(errorMessage(error));
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <Link href={from ? "/search?criteria=" + encodeURIComponent(from) : "/search"} className="font-semibold text-label underline">
        {from ? "← Back to results for " + from : "← Back to search"}
      </Link>

      <section className="relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-line bg-card p-5 shadow-soft sm:p-8 md:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bigArtwork(album.artworkUrl, 300)}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-25 blur-3xl"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bigArtwork(album.artworkUrl)}
          alt={"Cover of " + album.title}
          width={320}
          height={320}
          className="relative aspect-square w-full max-w-xs self-center rounded-2xl object-cover shadow-lift md:self-start"
        />
        <div className="relative min-w-0 flex-1">
          <h1 className="break-words text-3xl leading-tight sm:text-5xl">{album.title}</h1>
          <p className="mt-1 text-xl text-muted">{album.artist}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2">
            {stats.reviewCount > 0 ? (
              <>
                <Stars rating={stats.avgRating} />
                <span className="font-semibold tabular-nums">{stats.avgRating.toFixed(1)}</span>
                <span className="text-muted">
                  from {stats.reviewCount} {stats.reviewCount === 1 ? "note" : "notes"}
                </span>
              </>
            ) : (
              <span className="text-muted">No notes yet, yours could be the first</span>
            )}
          </p>
          <dl className="mt-4 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-1">
            <dt className="text-muted">Genre</dt>
            <dd>{album.genre || "Unknown"}</dd>
            <dt className="text-muted">Released</dt>
            <dd>{formatReleaseDate(album.releaseDate)}</dd>
            <dt className="text-muted">Tracks</dt>
            <dd className="tabular-nums">{album.trackCount}</dd>
            {formatPrice(album.price) && (
              <>
                <dt className="text-muted">Price on iTunes</dt>
                <dd className="tabular-nums">{formatPrice(album.price)}</dd>
              </>
            )}
            <dt className="text-muted">On shelves</dt>
            <dd className="tabular-nums">{stats.saveCount}</dd>
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className={saved ? btnGhost : btn} onClick={toggleSave} aria-pressed={saved}>
              {saved ? "On your shelf (remove)" : "Save to my shelf"}
            </button>
            {album.appleUrl && (
              <a href={album.appleUrl} target="_blank" rel="noreferrer" className={btnGhost}>
                Listen on Apple Music
              </a>
            )}
          </div>
          {!currentUser && (
            <p className="mt-2 text-sm text-muted">
              Saving and writing notes needs an account.{" "}
              <Link href={loginHref} className="font-semibold text-label underline">
                Log in
              </Link>
            </p>
          )}
        </div>
      </section>

      {currentUser?.role === "CURATOR" && (
        <section aria-labelledby="crate-heading" className={card}>
          <h2 id="crate-heading" className="text-xl">Add to one of your crates</h2>
          {myCrates.length === 0 ? (
            <p className="mt-2 text-muted">
              You dont have a crate yet.{" "}
              <Link href="/studio" className="font-semibold text-label underline">
                Make one in the studio
              </Link>
            </p>
          ) : (
            <form onSubmit={addToCrate} className="mt-3 grid gap-3 md:grid-cols-[1fr_2fr_auto] md:items-end">
              <div>
                <label htmlFor="crate" className={label}>Crate</label>
                <select id="crate" className={input} value={crateId} onChange={(event) => setCrateId(event.target.value)}>
                  {myCrates.map((crate) => (
                    <option key={crate._id} value={crate._id}>
                      {crate.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="crate-note" className={label}>Why this one</label>
                <input
                  id="crate-note"
                  className={input}
                  placeholder="One line about why it belongs"
                  value={crateNote}
                  onChange={(event) => setCrateNote(event.target.value)}
                />
              </div>
              <button type="submit" className={btn}>
                Add to crate
              </button>
            </form>
          )}
          {crateMessage && <p className="mt-2 text-sm font-semibold" role="status">{crateMessage}</p>}
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="notes-heading">
          <h2 id="notes-heading" className={sectionTitle}>Notes ({reviews.length})</h2>
          <form onSubmit={submitNote} className={card + " mb-4"}>
            <h3 className="text-lg">{myReview ? "Edit your note" : "Write a note"}</h3>
            <fieldset className="mt-2">
              <legend className={label}>Your rating</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label
                    key={value}
                    className={"cursor-pointer rounded-xl border px-3 py-2 text-lg hover:border-gold " + (value <= rating ? "border-gold bg-gold/10 text-gold" : "border-line text-muted")}
                  >
                    <input
                      type="radio"
                      name="rating"
                      value={value}
                      checked={rating === value}
                      onChange={() => setRating(value)}
                      className="sr-only"
                    />
                    <span aria-hidden="true">★</span>
                    <span className="sr-only">{value} {value === 1 ? "star" : "stars"}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="note" className={label + " mt-3"}>Your note</label>
            <textarea
              id="note"
              rows={3}
              className={input}
              placeholder="What did you think? Favorite track, when you listen to it, anything"
              value={body}
              onChange={(event) => setBody(event.target.value)}
            />
            {formError && <p className={errorBox + " mt-2"} role="alert">{formError}</p>}
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="submit" className={btn}>
                {!currentUser ? "Log in to post" : myReview ? "Save changes" : "Post note"}
              </button>
              {myReview && (
                <button type="button" className={btnGhost} onClick={() => deleteNote(myReview._id)}>
                  Delete my note
                </button>
              )}
            </div>
          </form>
          {reviews.length === 0 ? (
            <p className="text-muted">Nobody has written about this one yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {reviews.map((review) => (
                <ReviewItem key={review._id} review={review} showAlbum={false}>
                  {currentUser?.role === "ADMIN" && (
                    <button className={btnSmall + " mt-2"} onClick={() => deleteNote(review._id)}>
                      Remove this note
                    </button>
                  )}
                </ReviewItem>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-8">
          <section aria-labelledby="tracks-heading">
            <h2 id="tracks-heading" className={sectionTitle}>Tracklist</h2>
            {tracks.length === 0 ? (
              <p className="text-muted">iTunes didnt send a tracklist for this one.</p>
            ) : (
              <ol className={card + " divide-y divide-line !p-0"}>
                {tracks.map((track) => (
                  <li key={track.id} className="flex items-baseline gap-3 px-4 py-2">
                    <span className="w-6 shrink-0 text-right text-sm tabular-nums text-muted">{track.number}</span>
                    <span className="min-w-0 flex-1 break-words">{track.name}</span>
                    <span className="shrink-0 text-right text-sm tabular-nums text-muted">{formatDuration(track.millis)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section aria-labelledby="in-crates-heading">
            <h2 id="in-crates-heading" className={sectionTitle}>In these crates ({crates.length})</h2>
            {crates.length === 0 ? (
              <p className="text-muted">
                No curator has picked this one yet.{" "}
                <Link href="/crates" className="font-semibold text-label underline">
                  Browse crates
                </Link>
              </p>
            ) : (
              <div className="grid gap-4">
                {crates.map((crate) => (
                  <CrateCard key={crate._id} crate={crate} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function DetailsPage() {
  return (
    <Suspense fallback={<Loading what="album" />}>
      <Details />
    </Suspense>
  );
}

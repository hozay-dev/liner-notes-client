"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "./context/Session";
import * as usersClient from "./services/users";
import * as albumsClient from "./services/albums";
import * as reviewsClient from "./services/reviews";
import * as cratesClient from "./services/crates";
import type { Album, Crate, Review, User } from "./types";
import SearchForm from "./components/SearchForm";
import ReviewItem from "./components/ReviewItem";
import CrateCard from "./components/CrateCard";
import UserChip from "./components/UserChip";
import AlbumCard from "./components/AlbumCard";
import { bigArtwork } from "./services/format";
import { btn, btnGhost, card, sectionTitle } from "./components/ui";

type Counts = { users: number; albums: number; reviews: number; crates: number };

export default function Home() {
  const { currentUser, loading } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [crates, setCrates] = useState<Crate[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [myShelf, setMyShelf] = useState<Album[]>([]);
  const [myCrates, setMyCrates] = useState<Crate[]>([]);
  const [followingReviews, setFollowingReviews] = useState<Review[]>([]);
  const [failed, setFailed] = useState(false);
  // the stuff everybody sees
  useEffect(() => {
    Promise.all([
      reviewsClient.findRecentReviews(6),
      cratesClient.findPublishedCrates(3),
      usersClient.findRecentUsers(6),
      albumsClient.findSiteCounts(),
    ])
      .then(([recentReviews, recentCrates, recentUsers, siteCounts]) => {
        setReviews(recentReviews);
        setCrates(recentCrates);
        setMembers(recentUsers);
        setCounts(siteCounts);
      })
      .catch(() => setFailed(true));
  }, []);
  // the stuff only for whoever is logged in
  useEffect(() => {
    if (!currentUser) return;
    usersClient.findReviewsForUser(currentUser._id).then((list) => setMyReviews(list.slice(0, 3)));
    usersClient.findSavesForUser(currentUser._id).then((list) => setMyShelf(list.map((save) => save.album).filter((album) => album).slice(0, 4)));
    reviewsClient.findFollowingReviews(4).then(setFollowingReviews);
    if (currentUser.role === "CURATOR") {
      usersClient.findCratesForUser(currentUser._id).then((list) => setMyCrates(list.slice(0, 3)));
    }
  }, [currentUser]);

  // six different covers for the top of the page
  const covers = reviews
    .map((review) => review.album)
    .filter((album, index, list) => album && list.findIndex((other) => other && other._id === album._id) === index)
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-12">
      <section className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-ink px-5 py-9 text-paper shadow-lift sm:px-10 sm:py-14 lg:grid-cols-[3fr_2fr]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-label/40 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-gold/25 blur-3xl" />
        <div className="relative">
        {currentUser ? (
          <h1 className="text-4xl leading-[1.05] sm:text-5xl">Welcome back, {currentUser.firstName || currentUser.username}</h1>
        ) : (
          <h1 className="max-w-2xl text-4xl leading-[1.05] sm:text-6xl">Remember every album you listen to</h1>
        )}
        <p className="mt-4 max-w-xl text-lg text-paper/75">
          Search any album, write a quick note about it, save the ones you want to come back to, and follow people
          whose taste you trust. Curators put together crates, which are lists of albums with a line about each pick.
        </p>
        <div className="mt-7 max-w-xl rounded-2xl bg-white/10 p-2 text-ink ring-1 ring-white/15 backdrop-blur">
          <SearchForm />
        </div>
        {!currentUser && !loading && (
          <p className="mt-4 text-sm text-paper/80">
            You can look around without an account.{" "}
            <Link href="/register" className="font-semibold text-white underline">
              Sign up
            </Link>{" "}
            when you want to write a note or save something.
          </p>
        )}
        </div>
        {/* covers from the latest notes, just for looks */}
        <div aria-hidden="true" className="relative hidden rotate-3 grid-cols-3 gap-3 lg:grid">
          {covers.map((album, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={album._id}
              src={bigArtwork(album.artworkUrl, 300)}
              alt=""
              width={160}
              height={160}
              className={"aspect-square w-full rounded-xl object-cover shadow-lift ring-1 ring-white/10 " + (index % 3 === 1 ? "translate-y-4" : "")}
            />
          ))}
        </div>
      </section>

      {currentUser && currentUser.role === "ADMIN" && counts && (
        <section aria-labelledby="admin-heading" className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="admin-heading" className="text-2xl">Site numbers</h2>
            <Link href="/admin" className={btn}>
              Open the admin page
            </Link>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Members", counts.users],
              ["Notes", counts.reviews],
              ["Albums logged", counts.albums],
              ["Published crates", counts.crates],
            ].map(([name, value]) => (
              <div key={name} className="rounded-xl bg-paper p-4">
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="text-right text-2xl font-extrabold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {currentUser && currentUser.role === "CURATOR" && (
        <section aria-labelledby="studio-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="studio-heading" className="text-2xl">Your crates</h2>
            <Link href="/studio" className={btn}>
              Go to the studio
            </Link>
          </div>
          {myCrates.length === 0 ? (
            <p className={card + " text-muted"}>You havent made a crate yet. Start one in the studio.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myCrates.map((crate) => (
                <CrateCard key={crate._id} crate={crate} href={"/studio/" + crate._id} />
              ))}
            </div>
          )}
        </section>
      )}

      {currentUser && (
        <section aria-labelledby="mine-heading" className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 id="mine-heading" className={sectionTitle}>Your latest notes</h2>
            {myReviews.length === 0 ? (
              <p className={card + " text-muted"}>
                Nothing yet.{" "}
                <Link href="/search" className="font-semibold text-label underline">
                  Search for an album
                </Link>{" "}
                and write your first note.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {myReviews.map((review) => (
                  <ReviewItem key={review._id} review={review} showAuthor={false} />
                ))}
              </ul>
            )}
            <Link href="/profile" className="mt-3 inline-block font-semibold text-label underline">
              See everything on your profile
            </Link>
          </div>
          <div>
            <h2 className={sectionTitle}>From people you follow</h2>
            {followingReviews.length === 0 ? (
              <p className={card + " text-muted"}>
                Follow a few people and their notes show up here. The newest members are listed further down.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {followingReviews.map((review) => (
                  <ReviewItem key={review._id} review={review} />
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {currentUser && myShelf.length > 0 && (
        <section aria-labelledby="shelf-heading">
          <h2 id="shelf-heading" className={sectionTitle}>Last saved to your shelf</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {myShelf.map((album) => (
              <AlbumCard key={album._id} album={album} />
            ))}
          </div>
        </section>
      )}

      {failed && (
        <p className={card + " text-muted"}>
          The latest notes didnt load. The server might be waking up, give it a minute and refresh. Search still works.
        </p>
      )}

      <section aria-labelledby="latest-heading">
        <h2 id="latest-heading" className={sectionTitle}>Latest notes from everyone</h2>
        <ul className="grid gap-3 lg:grid-cols-2">
          {reviews.map((review) => (
            <ReviewItem key={review._id} review={review} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="crates-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="crates-heading" className="text-2xl">Newest crates</h2>
          <Link href="/crates" className={btnGhost}>
            See all crates
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {crates.map((crate) => (
            <CrateCard key={crate._id} crate={crate} />
          ))}
        </div>
      </section>

      <section aria-labelledby="members-heading">
        <h2 id="members-heading" className={sectionTitle}>Just joined</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <UserChip key={member._id} user={member} />
          ))}
        </div>
      </section>

      {/* who made this and where the code is */}
      <section aria-labelledby="team-heading" className={card}>
        <h2 id="team-heading" className="text-2xl">Team</h2>
        <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-sm text-muted">Name</dt>
            <dd className="font-bold">Jose Diaz</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Section</dt>
            <dd className="font-bold">CS5610 section 09 (online)</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Client repo</dt>
            <dd>
              <a href="https://github.com/hozay-dev/liner-notes-client" className="font-semibold text-label underline break-words">
                github.com/hozay-dev/liner-notes-client
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Server repo</dt>
            <dd>
              <a href="https://github.com/hozay-dev/liner-notes-server" className="font-semibold text-label underline break-words">
                github.com/hozay-dev/liner-notes-server
              </a>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

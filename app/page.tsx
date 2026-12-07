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

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-xl bg-ink px-5 py-8 text-paper sm:px-10 sm:py-12">
        {currentUser ? (
          <h1 className="text-3xl sm:text-4xl">Welcome back, {currentUser.firstName || currentUser.username}</h1>
        ) : (
          <h1 className="max-w-2xl text-3xl sm:text-5xl">Remember every album you listen to</h1>
        )}
        <p className="mt-3 max-w-2xl text-paper/80">
          Search any album, write a quick note about it, save the ones you want to come back to, and follow people
          whose taste you trust. Curators put together crates, which are lists of albums with a line about each pick.
        </p>
        <div className="mt-6 max-w-2xl text-ink">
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
      </section>

      {currentUser && currentUser.role === "ADMIN" && counts && (
        <section aria-labelledby="admin-heading" className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="admin-heading" className="text-xl">Site numbers</h2>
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
              <div key={name} className="rounded-md bg-paper p-3">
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
            <h2 id="studio-heading" className="text-xl">Your crates</h2>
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
          <h2 id="crates-heading" className="text-xl">Newest crates</h2>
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
    </div>
  );
}

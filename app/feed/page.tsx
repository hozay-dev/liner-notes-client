"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import * as reviewsClient from "../services/reviews";
import type { Album, Review, User } from "../types";
import RequireRole from "../components/RequireRole";
import ReviewItem from "../components/ReviewItem";
import AlbumCard from "../components/AlbumCard";
import UserChip from "../components/UserChip";
import { sectionTitle } from "../components/ui";

// listeners get this page, its what the people they follow have been playing
function Feed() {
  const { currentUser } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [shelf, setShelf] = useState<Album[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!currentUser) return;
    Promise.all([
      reviewsClient.findFollowingReviews(30),
      usersClient.findSavesForUser(currentUser._id),
      usersClient.findFollowing(currentUser._id),
    ]).then(([feed, saves, people]) => {
      setReviews(feed);
      setShelf(saves.map((save) => save.album).filter((album) => album));
      setFollowing(people);
      setLoaded(true);
    });
  }, [currentUser]);
  return (
    <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
      <section aria-labelledby="feed-h">
        <h1 id="feed-h" className="mb-1 text-3xl">My feed</h1>
        <p className="mb-4 text-muted">Notes from the {following.length} {following.length === 1 ? "person" : "people"} you follow, newest first.</p>
        {loaded && reviews.length === 0 ? (
          <p className="text-muted">
            Nothing here yet. Follow a curator from the{" "}
            <Link href="/crates" className="font-semibold text-label underline">crates page</Link> or someone from the{" "}
            <Link href="/" className="font-semibold text-label underline">home page</Link>.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {reviews.map((review) => (
              <ReviewItem key={review._id} review={review} />
            ))}
          </ul>
        )}
      </section>
      <div className="flex flex-col gap-8">
        <section aria-labelledby="queue-h">
          <h2 id="queue-h" className={sectionTitle}>Your shelf ({shelf.length})</h2>
          {loaded && shelf.length === 0 ? (
            <p className="text-muted">
              Save albums and they wait for you here.{" "}
              <Link href="/search" className="font-semibold text-label underline">Search albums</Link>
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2">
              {shelf.map((album) => (
                <AlbumCard key={album._id} album={album} />
              ))}
            </div>
          )}
        </section>
        <section aria-labelledby="people-h">
          <h2 id="people-h" className={sectionTitle}>People you follow</h2>
          <div className="grid gap-3">
            {following.map((person) => (
              <UserChip key={person._id} user={person} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function FeedPage() {
  return (
    <RequireRole role="LISTENER">
      <Feed />
    </RequireRole>
  );
}

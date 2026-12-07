"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import { formatDate, fullName } from "../services/format";
import type { Album, Crate, Review, User } from "../types";
import Avatar from "./Avatar";
import RoleBadge from "./RoleBadge";
import ReviewItem from "./ReviewItem";
import AlbumCard from "./AlbumCard";
import CrateCard from "./CrateCard";
import UserChip from "./UserChip";
import StateMessage, { Loading } from "./StateMessage";
import { btn, btnGhost, card } from "./ui";

// the public part of a profile. the same thing shows on /profile and /profile/id
export default function ProfileView({ userId, children }: { userId: string; children?: React.ReactNode }) {
  const { currentUser } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [missing, setMissing] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [shelf, setShelf] = useState<Album[]>([]);
  const [crates, setCrates] = useState<Crate[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [followers, setFollowers] = useState<User[]>([]);
  const isMe = currentUser?._id === userId;
  const load = useCallback(async () => {
    try {
      const found = await usersClient.findUserById(userId);
      setUser(found);
      const [userReviews, userSaves, userCrates, userFollowing, userFollowers] = await Promise.all([
        usersClient.findReviewsForUser(userId),
        usersClient.findSavesForUser(userId),
        usersClient.findCratesForUser(userId),
        usersClient.findFollowing(userId),
        usersClient.findFollowers(userId),
      ]);
      setReviews(userReviews);
      setShelf(userSaves.map((save) => save.album).filter((album) => album));
      setCrates(userCrates);
      setFollowing(userFollowing);
      setFollowers(userFollowers);
    } catch {
      setMissing(true);
    }
  }, [userId]);
  useEffect(() => {
    load();
  }, [load, currentUser]);

  if (missing) return <StateMessage title="We couldnt find that person">The account might have been removed.</StateMessage>;
  if (!user) return <Loading what="profile" />;

  const toggleFollow = async () => {
    if (!currentUser) {
      router.push("/login?next=" + encodeURIComponent("/profile/" + userId));
      return;
    }
    if (user.isFollowing) {
      await usersClient.unfollowUser(userId);
    } else {
      await usersClient.followUser(userId);
    }
    await load();
  };
  const roleLine =
    user.role === "LISTENER" ? ["Favorite genre", user.favoriteGenre]
    : user.role === "CURATOR" ? ["Curates", user.specialty]
    : ["Role", "Keeps the site clean"];
  const groups = [
    { id: "notes", name: "Notes", count: reviews.length },
    { id: "shelf", name: "Shelf", count: shelf.length },
    ...(user.role === "CURATOR" ? [{ id: "crates", name: "Crates", count: crates.length }] : []),
    { id: "following", name: "Following", count: following.length },
    { id: "followers", name: "Followers", count: followers.length },
  ];
  const who = isMe ? "You" : user.firstName || user.username;
  const heading = "mb-3 text-xl";

  return (
    <div className="flex flex-col gap-8">
      <section className={card + " flex flex-col gap-4 sm:flex-row sm:items-start"}>
        <Avatar user={user} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-3xl">
            <span className="break-words">{fullName(user)}</span>
            <RoleBadge role={user.role} />
          </h1>
          <p className="text-muted">
            @{user.username} · joined {formatDate(user.createdAt)}
          </p>
          {user.bio && <p className="mt-2 break-words">{user.bio}</p>}
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted">{roleLine[0]}</dt>
            <dd>{roleLine[1] || "Not filled in yet"}</dd>
            {user.role === "CURATOR" && user.website && (
              <>
                <dt className="text-muted">Website</dt>
                <dd className="break-all">
                  <a href={user.website} target="_blank" rel="noreferrer" className="font-semibold text-label underline">
                    {user.website}
                  </a>
                </dd>
              </>
            )}
          </dl>
        </div>
        {!isMe && (
          <button className={user.isFollowing ? btnGhost : btn} onClick={toggleFollow} aria-pressed={!!user.isFollowing}>
            {user.isFollowing ? "Following (unfollow)" : "Follow"}
          </button>
        )}
      </section>

      {children}

      <nav aria-label="Profile sections">
        <ul className={"grid grid-cols-2 gap-2 " + (groups.length === 5 ? "sm:grid-cols-5" : "sm:grid-cols-4")}>
          {groups.map((group) => (
            <li key={group.id}>
              <a href={"#" + group.id} className="flex items-baseline justify-between gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5 shadow-soft hover:border-ink/40">
                <span className="font-semibold">{group.name}</span>
                <span className="text-right tabular-nums text-muted">{group.count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="notes" aria-labelledby="notes-h">
        <h2 id="notes-h" className={heading}>Notes ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-muted">
            {who} {isMe ? "havent" : "hasnt"} written any notes yet.{" "}
            <Link href="/search" className="font-semibold text-label underline">Search for an album</Link>
          </p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {reviews.map((review) => (
              <ReviewItem key={review._id} review={review} showAuthor={false} />
            ))}
          </ul>
        )}
      </section>

      <section id="shelf" aria-labelledby="shelf-h">
        <h2 id="shelf-h" className={heading}>Shelf ({shelf.length})</h2>
        {shelf.length === 0 ? (
          <p className="text-muted">
            No saved albums yet.{" "}
            <Link href="/search" className="font-semibold text-label underline">Find something to save</Link>
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {shelf.map((album) => (
              <AlbumCard key={album._id} album={album} />
            ))}
          </div>
        )}
      </section>

      {user.role === "CURATOR" && (
        <section id="crates" aria-labelledby="crates-h">
          <h2 id="crates-h" className={heading}>Crates ({crates.length})</h2>
          {crates.length === 0 ? (
            <p className="text-muted">
              No crates published yet.{" "}
              <Link href="/crates" className="font-semibold text-label underline">Browse other crates</Link>
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {crates.map((crate) => (
                <CrateCard key={crate._id} crate={crate} href={isMe ? "/studio/" + crate._id : undefined} />
              ))}
            </div>
          )}
        </section>
      )}

      <section id="following" aria-labelledby="following-h">
        <h2 id="following-h" className={heading}>Following ({following.length})</h2>
        {following.length === 0 ? (
          <p className="text-muted">
            Not following anyone yet.{" "}
            <Link href="/" className="font-semibold text-label underline">See who just joined</Link>
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {following.map((person) => (
              <UserChip key={person._id} user={person} />
            ))}
          </div>
        )}
      </section>

      <section id="followers" aria-labelledby="followers-h">
        <h2 id="followers-h" className={heading}>Followers ({followers.length})</h2>
        {followers.length === 0 ? (
          <p className="text-muted">
            No followers yet.{" "}
            <Link href="/search" className="font-semibold text-label underline">Writing a few notes helps</Link>
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {followers.map((person) => (
              <UserChip key={person._id} user={person} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

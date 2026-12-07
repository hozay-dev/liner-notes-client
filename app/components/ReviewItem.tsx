import Link from "next/link";
import type { Review } from "../types";
import { bigArtwork, formatDate, fullName } from "../services/format";
import Avatar from "./Avatar";
import Stars from "./Stars";

// one note. showAlbum is for lists that mix albums, showAuthor for lists that mix people
export default function ReviewItem({
  review,
  showAlbum = true,
  showAuthor = true,
  children,
}: {
  review: Review;
  showAlbum?: boolean;
  showAuthor?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft sm:gap-4 sm:p-4">
      {showAlbum && review.album && (
        <Link href={"/details/" + review.album._id} className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bigArtwork(review.album.artworkUrl, 200)}
            alt={"Cover of " + review.album.title}
            width={72}
            height={72}
            className="h-16 w-16 rounded-lg object-cover shadow-sm sm:h-[72px] sm:w-[72px]"
          />
        </Link>
      )}
      {!showAlbum && showAuthor && review.author && (
        <Link href={"/profile/" + review.author._id} className="shrink-0">
          <Avatar user={review.author} />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        {showAlbum && review.album && (
          <Link href={"/details/" + review.album._id} className="block font-bold leading-snug hover:text-label">
            {review.album.title} <span className="font-normal text-muted">by {review.album.artist}</span>
          </Link>
        )}
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <Stars rating={review.rating} />
          {showAuthor && review.author && (
            <Link href={"/profile/" + review.author._id} className="font-semibold text-ink underline-offset-2 hover:underline">
              {fullName(review.author)}
            </Link>
          )}
          <span>{formatDate(review.createdAt)}</span>
        </p>
        <p className="mt-1 break-words">{review.body}</p>
        {children}
      </div>
    </li>
  );
}

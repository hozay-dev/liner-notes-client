import Link from "next/link";
import { btn, btnGhost, card } from "./ui";

// used for empty, error and not allowed states so nobody ends up stuck on a blank page
export default function StateMessage({
  title,
  children,
  onRetry,
}: {
  title: string;
  children?: React.ReactNode;
  onRetry?: () => void;
}) {
  return (
    <div className={card + " mx-auto max-w-xl text-center"}>
      <h2 className="text-xl">{title}</h2>
      {children && <p className="mt-2 text-muted">{children}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button className={btn} onClick={onRetry}>
            Try again
          </button>
        )}
        <Link href="/" className={btnGhost}>
          Back to home
        </Link>
        <Link href="/search" className={btnGhost}>
          Search albums
        </Link>
      </div>
    </div>
  );
}

export function Loading({ what }: { what: string }) {
  return <p className="py-10 text-center text-muted">Loading {what}...</p>;
}

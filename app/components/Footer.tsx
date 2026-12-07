import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-line bg-card/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 text-sm text-muted sm:px-6">
        <p>Liner Notes, a final project by Jose Diaz. Album info comes from the iTunes Search API.</p>
        <p className="flex gap-4">
          <Link href="/" className="font-semibold text-ink hover:underline">
            Home
          </Link>
          <Link href="/search" className="font-semibold text-ink hover:underline">
            Search
          </Link>
          <Link href="/privacy" className="font-semibold text-ink hover:underline">
            Privacy policy
          </Link>
        </p>
      </div>
    </footer>
  );
}

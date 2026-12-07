"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { btn, input } from "./ui";

// the search term goes in the url so reloading or sharing the page gives the same results
export default function SearchForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [criteria, setCriteria] = useState(initial);
  const search = (event: React.FormEvent) => {
    event.preventDefault();
    const term = criteria.trim();
    router.push(term ? "/search?criteria=" + encodeURIComponent(term) : "/search");
  };
  return (
    <form onSubmit={search} role="search" className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="criteria" className="sr-only">
        Search for an album or artist
      </label>
      <input
        id="criteria"
        className={input + " sm:flex-1"}
        placeholder="Album or artist, like Rumours or Bad Bunny"
        value={criteria}
        onChange={(event) => setCriteria(event.target.value)}
      />
      <button type="submit" className={btn}>
        Search
      </button>
    </form>
  );
}

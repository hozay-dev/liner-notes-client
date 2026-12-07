"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "../context/Session";
import * as cratesClient from "../services/crates";
import type { Crate } from "../types";
import CrateCard from "../components/CrateCard";
import StateMessage, { Loading } from "../components/StateMessage";
import { btn } from "../components/ui";

export default function CratesPage() {
  const { currentUser } = useSession();
  const [crates, setCrates] = useState<Crate[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setFailed(false);
    cratesClient.findPublishedCrates().then(setCrates).catch(() => setFailed(true));
  }, [attempt]);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Crates</h1>
          <p className="mt-1 text-muted">Lists of albums picked by curators, with a line about each one.</p>
        </div>
        {currentUser?.role === "CURATOR" && (
          <Link href="/studio" className={btn}>
            Make a crate
          </Link>
        )}
      </div>
      {failed && (
        <StateMessage title="The crates didnt load" onRetry={() => setAttempt(attempt + 1)}>
          The server might be waking up. Give it a few seconds.
        </StateMessage>
      )}
      {!failed && crates === null && <Loading what="crates" />}
      {crates && crates.length === 0 && <StateMessage title="No crates yet">Curators havent published anything so far.</StateMessage>}
      {crates && crates.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {crates.map((crate) => (
            <CrateCard key={crate._id} crate={crate} />
          ))}
        </div>
      )}
    </div>
  );
}

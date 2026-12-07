"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import * as cratesClient from "../services/crates";
import { errorMessage } from "../services/http";
import { formatDate } from "../services/format";
import type { Crate } from "../types";
import RequireRole from "../components/RequireRole";
import { btn, btnSmall, card, errorBox, input, label } from "../components/ui";

// curators only. this is where crates get made
function Studio() {
  const { currentUser } = useSession();
  const router = useRouter();
  const [crates, setCrates] = useState<Crate[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    if (!currentUser) return;
    setCrates(await usersClient.findCratesForUser(currentUser._id));
  }, [currentUser]);
  useEffect(() => {
    load();
  }, [load]);
  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Give the crate a title first");
      return;
    }
    try {
      const crate = await cratesClient.createCrate(title, description);
      router.push("/studio/" + crate._id);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };
  const remove = async (crate: Crate) => {
    if (!window.confirm("Delete " + crate.title + "? This cant be undone.")) return;
    await cratesClient.deleteCrate(crate._id);
    await load();
  };
  const togglePublished = async (crate: Crate) => {
    await cratesClient.updateCrate(crate._id, { published: !crate.published });
    await load();
  };
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl">Studio</h1>
        <p className="mt-1 text-muted">Build your crates here. Drafts stay private until you publish them.</p>
      </div>
      <form onSubmit={create} className={card + " grid gap-4 md:grid-cols-[1fr_2fr_auto] md:items-end"} noValidate>
        <div>
          <label htmlFor="title" className={label}>New crate title</label>
          <input id="title" className={input} placeholder="Like Sunday cleaning records" value={title} onChange={(event) => setTitle(event.target.value)} />
        </div>
        <div>
          <label htmlFor="description" className={label}>What is it about?</label>
          <input id="description" className={input} placeholder="A sentence people see before they open it" value={description} onChange={(event) => setDescription(event.target.value)} />
        </div>
        <button type="submit" className={btn}>
          Start crate
        </button>
        {error && <p className={errorBox + " md:col-span-3"} role="alert">{error}</p>}
      </form>
      <section aria-labelledby="mine-h">
        <h2 id="mine-h" className="mb-3 text-xl">Your crates ({crates.length})</h2>
        {crates.length === 0 ? (
          <p className="text-muted">No crates yet. Use the form above to start your first one.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {crates.map((crate) => (
              <li key={crate._id} className={card + " flex flex-col gap-3 md:flex-row md:items-center"}>
                <div className="min-w-0 flex-1">
                  <Link href={"/studio/" + crate._id} className="font-bold hover:text-label">
                    {crate.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {crate.published ? "Published" : "Draft"} · {crate.items.length} {crate.items.length === 1 ? "album" : "albums"} · updated {formatDate(crate.updatedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={"/studio/" + crate._id} className={btnSmall}>
                    Edit
                  </Link>
                  <button className={btnSmall} onClick={() => togglePublished(crate)}>
                    {crate.published ? "Unpublish" : "Publish"}
                  </button>
                  {crate.published && (
                    <Link href={"/crates/" + crate._id} className={btnSmall}>
                      View
                    </Link>
                  )}
                  <button className={btnSmall + " text-label-dark"} onClick={() => remove(crate)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function StudioPage() {
  return (
    <RequireRole role="CURATOR">
      <Studio />
    </RequireRole>
  );
}

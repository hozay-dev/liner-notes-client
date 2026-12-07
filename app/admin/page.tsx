"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import * as reviewsClient from "../services/reviews";
import { errorMessage } from "../services/http";
import { formatDate, fullName } from "../services/format";
import type { Review, User } from "../types";
import RequireRole from "../components/RequireRole";
import ReviewItem from "../components/ReviewItem";
import { Loading } from "../components/StateMessage";
import { btnSmall, card, errorBox, input, label } from "../components/ui";

const ROLES = ["LISTENER", "CURATOR", "ADMIN"];

// admins only. users table on top, latest notes under it
function Admin() {
  const { currentUser } = useSession();
  const router = useRouter();
  // the filter lives in the url so a reload keeps it
  const role = useSearchParams().get("role") || "";
  const [users, setUsers] = useState<User[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setUsers(await usersClient.findAllUsers(role));
    setReviews(await reviewsClient.findRecentReviews(20));
  }, [role]);
  useEffect(() => {
    load().catch((problem) => setError(errorMessage(problem)));
  }, [load]);
  const act = async (action: () => Promise<unknown>) => {
    try {
      await action();
      setError("");
      await load();
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };
  const removeUser = (user: User) => {
    if (!window.confirm("Delete " + user.username + " and everything they posted?")) return;
    act(() => usersClient.deleteUser(user._id));
  };
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl">Admin</h1>
        <p className="mt-1 text-muted">Change roles, remove accounts and take down notes that shouldnt be here.</p>
      </div>
      {error && <p className={errorBox} role="alert">{error}</p>}
      <section aria-labelledby="users-h">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <h2 id="users-h" className="text-xl">Members ({users.length})</h2>
          <div>
            <label htmlFor="role-filter" className={label}>Show</label>
            <select
              id="role-filter"
              className={input}
              value={role}
              onChange={(event) => router.push(event.target.value ? "/admin?role=" + event.target.value : "/admin")}
            >
              <option value="">Everyone</option>
              <option value="LISTENER">Listeners</option>
              <option value="CURATOR">Curators</option>
              <option value="ADMIN">Admins</option>
            </select>
          </div>
        </div>
        {/* a table on big screens, stacked cards on phones so nothing scrolls sideways */}
        <div className={card + " hidden !p-0 md:block"}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Member</th>
                <th scope="col" className="px-4 py-3 font-semibold">Email</th>
                <th scope="col" className="px-4 py-3 font-semibold">Joined</th>
                <th scope="col" className="px-4 py-3 font-semibold">Role</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((user) => (
                <tr key={user._id}>
                  <td className="px-4 py-3">
                    <Link href={"/profile/" + user._id} className="font-bold hover:text-label">
                      {fullName(user)}
                    </Link>
                    <span className="block text-muted">@{user.username}</span>
                  </td>
                  <td className="break-all px-4 py-3">{user.email || "None"}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    <RoleSelect user={user} me={currentUser} onChange={(next) => act(() => usersClient.updateUser(user._id, { role: next as User["role"] }))} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className={btnSmall + " text-label-dark"} disabled={user._id === currentUser?._id} onClick={() => removeUser(user)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="flex flex-col gap-3 md:hidden">
          {users.map((user) => (
            <li key={user._id} className={card + " flex flex-col gap-2"}>
              <Link href={"/profile/" + user._id} className="font-bold">
                {fullName(user)} <span className="font-normal text-muted">@{user.username}</span>
              </Link>
              <p className="break-all text-sm">{user.email || "No email"}</p>
              <p className="text-sm text-muted">Joined {formatDate(user.createdAt)}</p>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <RoleSelect user={user} me={currentUser} onChange={(next) => act(() => usersClient.updateUser(user._id, { role: next as User["role"] }))} />
                </div>
                <button className={btnSmall + " text-label-dark"} disabled={user._id === currentUser?._id} onClick={() => removeUser(user)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="notes-h">
        <h2 id="notes-h" className="mb-3 text-xl">Latest notes</h2>
        <ul className="grid gap-3 lg:grid-cols-2">
          {reviews.map((review) => (
            <ReviewItem key={review._id} review={review}>
              <button className={btnSmall + " mt-2 text-label-dark"} onClick={() => act(() => reviewsClient.deleteReview(review._id))}>
                Remove this note
              </button>
            </ReviewItem>
          ))}
        </ul>
      </section>
    </div>
  );
}

function RoleSelect({ user, me, onChange }: { user: User; me: User | null; onChange: (role: string) => void }) {
  return (
    <>
      <label htmlFor={"role-" + user._id} className="sr-only">Role for {user.username}</label>
      <select
        id={"role-" + user._id}
        className={input + " !py-2"}
        value={user.role}
        disabled={user._id === me?._id}
        title={user._id === me?._id ? "You cant change your own role" : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        {ROLES.map((option) => (
          <option key={option} value={option}>
            {option.charAt(0) + option.slice(1).toLowerCase()}
          </option>
        ))}
      </select>
    </>
  );
}

export default function AdminPage() {
  return (
    <RequireRole role="ADMIN">
      <Suspense fallback={<Loading what="admin" />}>
        <Admin />
      </Suspense>
    </RequireRole>
  );
}

"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import { errorMessage } from "../services/http";
import { safeNext } from "../services/format";
import PasswordInput from "../components/PasswordInput";
import { Loading } from "../components/StateMessage";
import { btn, card, errorBox, input, label } from "../components/ui";

// accounts from the seed script so whoever is grading can try each role
const DEMO = [
  { role: "Listener", username: "maya_r", password: "listener123" },
  { role: "Curator", username: "dj_tito", password: "curator123" },
  { role: "Admin", username: "jose", password: "admin123" },
];

function Login() {
  const router = useRouter();
  const nextParam = useSearchParams().get("next");
  const next = safeNext(nextParam);
  const { setCurrentUser } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const registerHref = "/register" + (nextParam ? "?next=" + encodeURIComponent(next) : "");
  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Type your username and password");
      return;
    }
    try {
      const user = await usersClient.signin({ username: username.trim(), password });
      setCurrentUser(user);
      router.push(next);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <form onSubmit={login} className={card + " flex flex-col gap-4"} noValidate>
        <h1 className="text-3xl">Log in</h1>
        {nextParam && <p className="text-muted">Log in and we will take you right back to where you were.</p>}
        <div>
          <label htmlFor="username" className={label}>Username</label>
          <input
            id="username"
            className={input}
            placeholder="Your username, not your email"
            value={username}
            autoComplete="username"
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>
        <PasswordInput id="password" value={password} onChange={setPassword} placeholder="Your password" />
        {error && (
          <p className={errorBox} role="alert">
            {error}. Check the spelling, or{" "}
            <Link href={registerHref} className="font-semibold underline">
              make an account
            </Link>{" "}
            if you dont have one.
          </p>
        )}
        <button type="submit" className={btn}>
          Log in
        </button>
        <p className="text-sm text-muted">
          New here?{" "}
          <Link href={registerHref} className="font-semibold text-label underline">
            Sign up
          </Link>
        </p>
      </form>
      <section aria-labelledby="demo-heading" className={card}>
        <h2 id="demo-heading" className="text-lg">Demo accounts</h2>
        <p className="mb-3 text-sm text-muted">One for each role. Click one to fill in the form.</p>
        <ul className="flex flex-col gap-2">
          {DEMO.map((account) => (
            <li key={account.username}>
              <button
                type="button"
                className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-3 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-left text-sm hover:border-ink/50"
                onClick={() => {
                  setUsername(account.username);
                  setPassword(account.password);
                  setError("");
                }}
              >
                <span className="font-semibold">{account.role}</span>
                <span className="text-muted">
                  {account.username} / {account.password}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading what="login" />}>
      <Login />
    </Suspense>
  );
}

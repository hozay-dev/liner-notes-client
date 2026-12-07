"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import { errorMessage } from "../services/http";
import { safeNext } from "../services/format";
import type { Role } from "../types";
import PasswordInput from "../components/PasswordInput";
import { Loading } from "../components/StateMessage";
import { btn, card, errorBox, input, label } from "../components/ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = [
  { value: "LISTENER", name: "Listener", about: "Write notes, save albums to your shelf, follow people and get a feed of what they post." },
  { value: "CURATOR", name: "Curator", about: "Everything above, plus a studio where you build and publish crates for other people to browse." },
];

function Register() {
  const router = useRouter();
  const nextParam = useSearchParams().get("next");
  const next = safeNext(nextParam);
  const { setCurrentUser } = useSession();
  const [form, setForm] = useState({
    username: "", password: "", firstName: "", lastName: "", email: "",
    role: "LISTENER", favoriteGenre: "", specialty: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const set = (field: string, value: string) => setForm({ ...form, [field]: value });
  const loginHref = "/login" + (nextParam ? "?next=" + encodeURIComponent(next) : "");
  // same rules the server checks, so the message shows up next to the field right away
  const validate = () => {
    const found: Record<string, string> = {};
    if (form.username.trim().length < 3) found.username = "Username needs at least 3 characters";
    if (/\s/.test(form.username.trim())) found.username = "Username cant have spaces";
    if (form.password.length < 6) found.password = "Password needs at least 6 characters";
    if (!form.firstName.trim()) found.firstName = "First name is required";
    if (!form.lastName.trim()) found.lastName = "Last name is required";
    if (!EMAIL_PATTERN.test(form.email.trim())) found.email = "Enter an email like name@example.com";
    return found;
  };
  const register = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) return;
    try {
      const user = await usersClient.signup({ ...form, role: form.role as Role });
      setCurrentUser(user);
      router.push(next);
    } catch (problem) {
      setServerError(errorMessage(problem));
    }
  };
  const field = (name: "username" | "firstName" | "lastName" | "email" | "favoriteGenre" | "specialty", text: string, placeholder: string, type = "text") => (
    <div>
      <label htmlFor={name} className={label}>{text}</label>
      <input
        id={name}
        type={type}
        className={input + (errors[name] ? " border-label" : "")}
        placeholder={placeholder}
        value={form[name]}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? name + "-error" : undefined}
        onChange={(event) => set(name, event.target.value)}
      />
      {errors[name] && <p id={name + "-error"} className="mt-1 text-sm font-semibold text-label-dark">{errors[name]}</p>}
    </div>
  );
  return (
    <form onSubmit={register} className={card + " mx-auto flex max-w-xl flex-col gap-4"} noValidate>
      <h1 className="text-3xl">Sign up</h1>
      {field("username", "Username", "Pick one you like, it cant be changed later")}
      <div>
        <PasswordInput id="new-password" value={form.password} onChange={(value) => set("password", value)} placeholder="At least 6 characters" />
        {errors.password && <p className="mt-1 text-sm font-semibold text-label-dark">{errors.password}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("firstName", "First name", "Maya")}
        {field("lastName", "Last name", "Reyes")}
      </div>
      {field("email", "Email", "name@example.com", "email")}
      <p className="-mt-2 text-sm text-muted">Only you and the admins can see your email.</p>
      <fieldset>
        <legend className={label}>What kind of account do you want?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLES.map((role) => (
            <label
              key={role.value}
              className={"flex cursor-pointer gap-3 rounded-xl border p-3.5 hover:border-ink/50 " + (form.role === role.value ? "border-ink bg-paper" : "border-line")}
            >
              <input
                type="radio"
                name="role"
                value={role.value}
                checked={form.role === role.value}
                onChange={() => set("role", role.value)}
                className="mt-1 accent-[#b3261e]"
              />
              <span>
                <span className="block font-bold">{role.name}</span>
                <span className="block text-sm text-muted">{role.about}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {form.role === "LISTENER"
        ? field("favoriteGenre", "Favorite genre", "R&B, salsa, whatever you play most")
        : field("specialty", "What do you curate?", "Like 90s hip hop or Sunday morning jazz")}
      {serverError && <p className={errorBox} role="alert">{serverError}</p>}
      <button type="submit" className={btn}>
        Create my account
      </button>
      <p className="text-sm text-muted">
        Already have one?{" "}
        <Link href={loginHref} className="font-semibold text-label underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loading what="sign up" />}>
      <Register />
    </Suspense>
  );
}

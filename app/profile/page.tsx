"use client";
import { useEffect, useState } from "react";
import { useSession } from "../context/Session";
import * as usersClient from "../services/users";
import { errorMessage } from "../services/http";
import RequireRole from "../components/RequireRole";
import ProfileView from "../components/ProfileView";
import PasswordInput from "../components/PasswordInput";
import { btn, card, errorBox, input, label } from "../components/ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+() -]{7,}$/;

function EditProfile() {
  const { currentUser, setCurrentUser } = useSession();
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", bio: "",
    favoriteGenre: "", specialty: "", website: "", moderationNote: "",
  });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!currentUser) return;
    setForm({
      firstName: currentUser.firstName || "",
      lastName: currentUser.lastName || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      bio: currentUser.bio || "",
      favoriteGenre: currentUser.favoriteGenre || "",
      specialty: currentUser.specialty || "",
      website: currentUser.website || "",
      moderationNote: currentUser.moderationNote || "",
    });
  }, [currentUser]);
  if (!currentUser) return null;
  const set = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
    setSaved(false);
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaved(false);
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and last name cant be empty");
      return;
    }
    if (form.email && !EMAIL_PATTERN.test(form.email.trim())) {
      setError("Enter an email like name@example.com");
      return;
    }
    if (form.phone && !PHONE_PATTERN.test(form.phone.trim())) {
      setError("Phone should be numbers, like 617-555-0101");
      return;
    }
    if (password && password.length < 6) {
      setError("New password needs at least 6 characters");
      return;
    }
    try {
      const updated = await usersClient.updateUser(currentUser._id, password ? { ...form, password } : form);
      setCurrentUser(updated);
      setPassword("");
      setError("");
      setSaved(true);
      setVersion(version + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };
  const text = (name: keyof typeof form, title: string, placeholder: string, type = "text") => (
    <div>
      <label htmlFor={name} className={label}>{title}</label>
      <input id={name} type={type} className={input} placeholder={placeholder} value={form[name]} onChange={(event) => set(name, event.target.value)} />
    </div>
  );
  return (
    <ProfileView key={version} userId={currentUser._id}>
      <form onSubmit={save} className={card + " flex flex-col gap-4"} noValidate>
        <div>
          <h2 className="text-xl">Your details</h2>
          <p className="text-sm text-muted">Email and phone are private. Other people never see them on your profile.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="username" className={label}>Username</label>
            <input id="username" className={input + " bg-paper text-muted"} value={currentUser.username} placeholder="Username" disabled />
            <p className="mt-1 text-sm text-muted">Usernames cant be changed.</p>
          </div>
          <PasswordInput id="new-password" labelText="New password" value={password} onChange={setPassword} placeholder="Leave empty to keep the one you have" />
          {text("firstName", "First name", "First name")}
          {text("lastName", "Last name", "Last name")}
          {text("email", "Email (private)", "name@example.com", "email")}
          {text("phone", "Phone (private)", "617-555-0101", "tel")}
          {currentUser.role === "LISTENER" && text("favoriteGenre", "Favorite genre", "R&B, salsa, whatever you play most")}
          {currentUser.role === "CURATOR" && text("specialty", "What do you curate?", "Like 90s hip hop or Sunday morning jazz")}
          {currentUser.role === "CURATOR" && text("website", "Website", "https://your-mixes.com", "url")}
          {currentUser.role === "ADMIN" && text("moderationNote", "Moderation note (admins only)", "Anything the other admins should know")}
        </div>
        <div>
          <label htmlFor="bio" className={label}>Bio</label>
          <textarea id="bio" rows={2} className={input} placeholder="A line or two about what you listen to" value={form.bio} onChange={(event) => set("bio", event.target.value)} />
        </div>
        {error && <p className={errorBox} role="alert">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={btn}>
            Save changes
          </button>
          {saved && <p className="text-sm font-semibold" role="status">Saved</p>}
        </div>
      </form>
    </ProfileView>
  );
}

export default function ProfilePage() {
  return (
    <RequireRole>
      <EditProfile />
    </RequireRole>
  );
}

import type { User } from "../types";
// one place for how dates, money and names look so its the same on every page
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
// release dates come from itunes as midnight utc, without this they show up a day early
const releaseFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const moneyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatDate = (date?: string) => (date ? dateFormat.format(new Date(date)) : "");
export const formatReleaseDate = (date?: string) => (date ? releaseFormat.format(new Date(date)) : "");
export const formatYear = (date?: string) => (date ? String(new Date(date).getUTCFullYear()) : "");
export const formatPrice = (price?: number) => (price === undefined || price < 0 ? "" : moneyFormat.format(price));
export const formatDuration = (millis: number) => {
  const seconds = Math.round(millis / 1000);
  const rest = seconds % 60;
  return Math.floor(seconds / 60) + ":" + (rest < 10 ? "0" : "") + rest;
};
export const fullName = (user: User) => {
  const name = ((user.firstName || "") + " " + (user.lastName || "")).trim();
  return name || user.username;
};
export const roleLabel = (role: string) => role.charAt(0) + role.slice(1).toLowerCase();
// itunes gives a 100px cover, swapping the size in the url gets a bigger one
export const bigArtwork = (url: string, size = 600) => (url || "").replace("100x100bb", size + "x" + size + "bb");
// only lets ?next= send you somewhere on this site
export const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/");

"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "../context/Session";
import { fullName, roleLabel } from "../services/format";

export default function Nav() {
  const { currentUser, signout } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // the links change with who is logged in and what role they have
  const links = [
    { href: "/", label: "Home" },
    { href: "/search", label: "Search" },
    { href: "/crates", label: "Crates" },
  ];
  if (currentUser?.role === "LISTENER") links.push({ href: "/feed", label: "My Feed" });
  if (currentUser?.role === "CURATOR") links.push({ href: "/studio", label: "Studio" });
  if (currentUser?.role === "ADMIN") links.push({ href: "/admin", label: "Admin" });
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const linkClass = (href: string) =>
    "block rounded-full px-3.5 py-2 text-sm font-semibold " +
    (isActive(href) ? "bg-ink text-paper" : "text-ink hover:bg-line/60");
  const logout = async () => {
    await signout();
    setOpen(false);
    router.push("/");
  };
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-card/85 backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="mr-2 flex items-center gap-2 text-lg font-extrabold" onClick={() => setOpen(false)}>
          <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-ink">
            <span className="h-2.5 w-2.5 rounded-full bg-label" />
          </span>
          Liner Notes
        </Link>
        <button
          className="ml-auto rounded-full border border-line px-4 py-2 text-sm font-semibold md:hidden"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <div id="nav-links" className={(open ? "flex" : "hidden") + " w-full flex-col gap-1 md:flex md:w-auto md:flex-1 md:flex-row md:items-center"}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(link.href)}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-1 md:ml-auto md:flex-row md:items-center md:gap-2">
            {currentUser ? (
              <>
                <Link
                  href="/profile"
                  className={linkClass("/profile") + " flex items-center gap-2"}
                  onClick={() => setOpen(false)}
                  title="Your profile"
                >
                  <span className="truncate">{fullName(currentUser)}</span>
                  <span className="rounded-full border border-current px-2 py-0.5 text-xs uppercase tracking-wide">
                    {roleLabel(currentUser.role)}
                  </span>
                </Link>
                <button className="cursor-pointer rounded-full px-3.5 py-2 text-left text-sm font-semibold hover:bg-line/60" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={linkClass("/login")} onClick={() => setOpen(false)}>
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="block rounded-full bg-label px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-label-dark"
                  onClick={() => setOpen(false)}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

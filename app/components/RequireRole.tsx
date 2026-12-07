"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "../context/Session";
import { roleLabel } from "../services/format";
import StateMessage, { Loading } from "./StateMessage";

// wraps the pages that need a login. role is optional, leave it off for any logged in user
export default function RequireRole({ role, children }: { role?: string; children: React.ReactNode }) {
  const { currentUser, loading } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!loading && !currentUser) {
      router.replace("/login?next=" + encodeURIComponent(pathname));
    }
  }, [loading, currentUser, router, pathname]);
  if (loading || !currentUser) return <Loading what="your account" />;
  if (role && currentUser.role !== role) {
    return (
      <StateMessage title={"This page is for " + roleLabel(role).toLowerCase() + "s"}>
        You are logged in as a {roleLabel(currentUser.role).toLowerCase()}, so there is nothing for you here. Everything
        else on the site still works.
      </StateMessage>
    );
  }
  return <>{children}</>;
}

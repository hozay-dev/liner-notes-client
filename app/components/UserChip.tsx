import Link from "next/link";
import type { User } from "../types";
import { fullName } from "../services/format";
import Avatar from "./Avatar";
import RoleBadge from "./RoleBadge";

export default function UserChip({ user }: { user: User }) {
  return (
    <Link href={"/profile/" + user._id} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft transition hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-lift">
      <Avatar user={user} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{fullName(user)}</span>
        <span className="block truncate text-sm text-muted">@{user.username}</span>
      </span>
      <RoleBadge role={user.role} />
    </Link>
  );
}

import { roleLabel } from "../services/format";

export default function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    LISTENER: "border-line text-muted",
    CURATOR: "border-gold text-gold",
    ADMIN: "border-label text-label",
  };
  return (
    <span className={"rounded-full border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide " + colors[role]}>
      {roleLabel(role)}
    </span>
  );
}

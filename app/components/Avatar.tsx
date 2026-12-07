import type { User } from "../types";
import { fullName } from "../services/format";

export default function Avatar({ user, size = 40 }: { user: User; size?: number }) {
  const name = fullName(user);
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, background: user.avatarColor || "#675e55", fontSize: size * 0.42 }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

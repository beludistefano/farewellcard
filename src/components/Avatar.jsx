import { hashString } from "../lib/random";

export default function Avatar({ name }) {
  const hue = hashString(name) % 360;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ background: `hsl(${hue} 75% 86%)`, color: `hsl(${hue} 45% 28%)` }}
    >
      {initials}
    </span>
  );
}

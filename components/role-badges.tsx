import { hasAdminRole } from "@dmitra088/nextshop-web-kit/auth/roles";
import { roleNames } from "@/lib/users";

/** One pill per role; admin is inked so it stands out in a list of customers. "—" when no role is set. */
export default function RoleBadges({ role }: { role: string | null }) {
  const names = roleNames(role);
  if (names.length === 0) return <span className="text-subtle">—</span>;

  return (
    <span className="flex gap-1.5">
      {names.map((name) => (
        <span
          key={name}
          className={`rounded-full border px-2 py-0.5 text-[11.5px] leading-[1.4] font-medium whitespace-nowrap ${
            hasAdminRole(name) ? "border-ink bg-ink text-on-ink" : "border-line-3 text-muted"
          }`}
        >
          {name}
        </span>
      ))}
    </span>
  );
}

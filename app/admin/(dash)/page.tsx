import type { Metadata } from "next";
import { requireAdmin } from "@dmitra088/nextshop-web-kit/auth/server";
import { products } from "@dmitra088/nextshop-web-kit/commerce/catalog";
import { formatCount, formatDate } from "@dmitra088/nextshop-web-kit/commerce/format";
import { SEED_ORDERS } from "@dmitra088/nextshop-web-kit/commerce/orders";
import { departments, featuredDepartments } from "@dmitra088/nextshop-web-kit/commerce/taxonomy";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import PageHeading from "@/components/page-heading";
import RoleBadges from "@/components/role-badges";
import UsersUnavailable from "@/components/users-unavailable";
import { listUsers } from "@/lib/customers";
import { customerCount, initials } from "@/lib/users";

export const metadata: Metadata = { title: "Overview" };

const RECENT_SIGN_UPS = 5;

type Tile = { href: string; label: string; value: string; hint: string; demo?: boolean };

// The dashboard home. Tiles follow the design's account overview tiles (lines 887-894); catalog and orders are web-kit's
// mock data, customers are real accounts from auth-service.
export default async function OverviewPage() {
  await requireAdmin("/admin");
  const users = await listUsers();
  const customers = users.ok ? customerCount(users.list) : null;

  const tiles: Tile[] = [
    { href: "/admin/products", label: "Products", value: formatCount(products.length), hint: "Mock catalog" },
    {
      href: "/admin/products",
      label: "Departments",
      value: formatCount(departments.length),
      hint: `${featuredDepartments.length} featured on the home page`,
    },
    {
      href: "/admin/orders",
      label: "Orders",
      value: formatCount(SEED_ORDERS.length),
      hint: "Seed orders",
      demo: true,
    },
    {
      href: "/admin/customers",
      label: "Customers",
      value: customers ? formatCount(customers.count) : "—",
      hint: customers ? (customers.exact ? "Live from auth-service" : "Estimate: over 100 accounts") : "Unavailable",
    },
  ];

  return (
    <>
      <PageHeading eyebrow="Dashboard" title="Overview">
        The shop at a glance. Everything here is read-only in Phase 1.
      </PageHeading>

      <ul className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <li key={tile.label}>
            <ZoneLink href={tile.href} className="card hover:border-ink flex h-full flex-col gap-1.5 p-5">
              <span className="flex items-center gap-2">
                <span className="label-mono">{tile.label}</span>
                {/* Negative margins keep the pill from making this tile's label row taller than its neighbours'. */}
                {tile.demo && (
                  <span className="label-mono border-line-3 -my-1 rounded-full border px-1.5 py-[3px] text-[9.5px]">
                    Demo
                  </span>
                )}
              </span>
              <span className="text-[26px] font-semibold tracking-[-0.02em]">{tile.value}</span>
              <span className="text-subtle text-[12.5px]">{tile.hint}</span>
            </ZoneLink>
          </li>
        ))}
      </ul>

      <section aria-labelledby="recent-sign-ups-title">
        <div className="mb-3 flex items-baseline">
          <h2 id="recent-sign-ups-title" className="text-base font-semibold">
            Recent sign-ups
          </h2>
          <ZoneLink href="/admin/customers" className="text-accent ml-auto text-sm hover:underline">
            All customers
          </ZoneLink>
        </div>

        {!users.ok ? (
          <UsersUnavailable failure={users.failure} status={users.status} returnTo="/admin" />
        ) : users.list.users.length === 0 ? (
          <p className="text-muted text-sm">No accounts yet.</p>
        ) : (
          <ul className="border-line-2 divide-line-1 divide-y overflow-hidden rounded-md border">
            {users.list.users.slice(0, RECENT_SIGN_UPS).map((user) => (
              <li key={user.id} className="flex items-center gap-3.5 px-[18px] py-[13px]">
                <span
                  aria-hidden="true"
                  className="bg-wash text-muted flex size-9 flex-none items-center justify-center rounded-full text-[12.5px] font-semibold"
                >
                  {initials(user)}
                </span>
                <div className="min-w-0 flex-1">
                  {/* An account without a name shows its email once, as the main line. */}
                  <p className="truncate text-sm font-semibold">{user.name || user.email}</p>
                  {user.name && <p className="text-muted truncate text-[13px]">{user.email}</p>}
                </div>
                <RoleBadges role={user.role} />
                <span className="text-subtle hidden w-[92px] flex-none text-right text-[12.5px] sm:block">
                  {user.createdAt ? formatDate(user.createdAt) : "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

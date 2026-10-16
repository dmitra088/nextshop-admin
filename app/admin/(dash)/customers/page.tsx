import type { Metadata } from "next";
import { requireAdmin } from "@dmitra088/nextshop-web-kit/auth/server";
import { formatCount, formatDate } from "@dmitra088/nextshop-web-kit/commerce/format";
import DataTable, { td, th } from "@/components/data-table";
import PageHeading from "@/components/page-heading";
import RoleBadges from "@/components/role-badges";
import UsersUnavailable from "@/components/users-unavailable";
import { listUsers } from "@/lib/customers";

export const metadata: Metadata = { title: "Customers" };

// Real accounts, live from auth-service through Better Auth's admin listUsers with the admin's own session. Admins are
// listed too (created by `admin:create`), marked by their role.
export default async function CustomersPage() {
  await requireAdmin("/admin/customers");
  const result = await listUsers();

  return (
    <>
      <PageHeading eyebrow="People" title="Customers">
        Every account in auth-service, newest first: customers and the admins created for the shop.
      </PageHeading>

      {!result.ok ? (
        <UsersUnavailable failure={result.failure} status={result.status} returnTo="/admin/customers" />
      ) : result.list.users.length === 0 ? (
        <div className="border-line-2 rounded-md border px-[18px] py-10 text-center">
          <p className="text-sm font-semibold">No accounts yet.</p>
          <p className="text-muted mt-1 text-[13px]">Customers appear here as soon as they register.</p>
        </div>
      ) : (
        <>
          <p className="text-muted mb-3 text-[13px]">
            {result.list.total > result.list.users.length
              ? `Showing the newest ${formatCount(result.list.users.length)} of ${formatCount(result.list.total)} accounts`
              : `${formatCount(result.list.total)} ${result.list.total === 1 ? "account" : "accounts"}`}
          </p>
          <DataTable
            label="Customers"
            minWidth="min-w-[860px]"
            head={
              <>
                <th scope="col" className={th}>
                  Name
                </th>
                <th scope="col" className={th}>
                  Email
                </th>
                <th scope="col" className={th}>
                  Role
                </th>
                <th scope="col" className={th}>
                  Email verified
                </th>
                <th scope="col" className={th}>
                  Banned
                </th>
                <th scope="col" className={th}>
                  Created
                </th>
              </>
            }
          >
            {result.list.users.map((user) => (
              <tr key={user.id} className="hover:bg-canvas">
                <td className={`${td} font-medium whitespace-nowrap`}>
                  {user.name || <span className="text-subtle">—</span>}
                </td>
                <td className={`${td} whitespace-nowrap`}>{user.email}</td>
                <td className={td}>
                  <RoleBadges role={user.role} />
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  {user.emailVerified ? (
                    <span className="text-success font-medium">Verified</span>
                  ) : (
                    <span className="text-muted">Not verified</span>
                  )}
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  {user.banned ? (
                    <span className="text-deal font-semibold">
                      Banned{user.banExpires && ` until ${formatDate(user.banExpires)}`}
                    </span>
                  ) : (
                    <span className="text-subtle">No</span>
                  )}
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  {user.createdAt ? formatDate(user.createdAt) : <span className="text-subtle">—</span>}
                </td>
              </tr>
            ))}
          </DataTable>
        </>
      )}
    </>
  );
}

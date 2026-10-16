import type { Metadata } from "next";
import { requireAdmin } from "@dmitra088/nextshop-web-kit/auth/server";
import { shortName, getProduct } from "@dmitra088/nextshop-web-kit/commerce/catalog";
import { formatCount, formatDate, formatPrice } from "@dmitra088/nextshop-web-kit/commerce/format";
import {
  itemCount,
  newestFirst,
  SEED_ORDERS,
  statusLabel,
  type OrderItem,
} from "@dmitra088/nextshop-web-kit/commerce/orders";
import { statusTone } from "@dmitra088/nextshop-web-kit/ui/order-card";
import DataTable, { td, th } from "@/components/data-table";
import Notice from "@/components/notice";
import PageHeading from "@/components/page-heading";

export const metadata: Metadata = { title: "Orders" };

const itemName = (item: OrderItem) => {
  const product = getProduct(item.productId);
  return product ? shortName(product) : item.name.split(",")[0];
};

// The seed orders every signed-in shopper sees as sample history. Placed orders live in each shopper's own browser
// cookie until Phase 2, so the admin can't see them; the order service brings real ones.
export default async function OrdersPage() {
  await requireAdmin("/admin/orders");
  const orders = [...SEED_ORDERS].sort(newestFirst);

  return (
    <>
      <PageHeading eyebrow="Sales" title="Orders" />
      <Notice lead="Demo data — real orders arrive with the order service.">
        These are the {orders.length} seed orders every signed-in shopper sees as sample history.
      </Notice>

      <DataTable
        label="Orders"
        minWidth="min-w-[860px]"
        head={
          <>
            <th scope="col" className={th}>
              Order
            </th>
            <th scope="col" className={th}>
              Customer
            </th>
            <th scope="col" className={th}>
              Placed
            </th>
            <th scope="col" className={th}>
              Status
            </th>
            <th scope="col" className={th}>
              Items
            </th>
            <th scope="col" className={`${th} text-right`}>
              Total
            </th>
          </>
        }
      >
        {orders.map((order) => (
          <tr key={order.id} className="hover:bg-canvas">
            <td className={`${td} font-mono text-[12.5px] whitespace-nowrap`}>#{order.id}</td>
            <td className={`${td} whitespace-nowrap`}>{order.email}</td>
            <td className={`${td} whitespace-nowrap`}>{formatDate(order.placedAt)}</td>
            <td className={`${td} font-semibold whitespace-nowrap ${statusTone[order.status]}`}>{statusLabel(order)}</td>
            <td className={`${td} min-w-[220px]`}>
              {formatCount(itemCount(order))} {itemCount(order) === 1 ? "item" : "items"}
              <span className="text-subtle mt-0.5 block text-[12.5px]">{order.items.map(itemName).join(", ")}</span>
            </td>
            <td className={`${td} text-right font-semibold whitespace-nowrap tabular-nums`}>
              {formatPrice(order.total)}
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}

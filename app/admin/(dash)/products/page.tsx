import type { Metadata } from "next";
import { requireAdmin } from "@dmitra088/nextshop-web-kit/auth/server";
import Notice from "@/components/notice";
import PageHeading from "@/components/page-heading";
import { departmentOptions, productRows } from "@/lib/products";
import ProductsTable from "./products-table";

export const metadata: Metadata = { title: "Products" };

// The mock catalog every zone shares, as a filterable table. Rows are built here and filtered in the browser.
export default async function ProductsPage() {
  await requireAdmin("/admin/products");
  const rows = productRows();

  return (
    <>
      <PageHeading eyebrow="Catalog" title="Products" />
      <Notice lead={<>Read-only until the catalog service ships (Phase&nbsp;2).</>}>
        These are the {rows.length} mock products the storefront, cart and checkout use today.
      </Notice>
      <ProductsTable rows={rows} departments={departmentOptions(rows)} />
    </>
  );
}

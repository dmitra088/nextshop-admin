"use client";

import { useState } from "react";
import { formatCount, formatPrice } from "@dmitra088/nextshop-web-kit/commerce/format";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import DataTable, { td, th } from "@/components/data-table";
import { filterProductRows, type DepartmentOption, type ProductRow } from "@/lib/product-filter";

type ProductsTableProps = {
  rows: ProductRow[];
  departments: DepartmentOption[];
};

/** The catalog table with an instant text filter and a department select. Filtering happens in the browser. */
export default function ProductsTable({ rows, departments }: ProductsTableProps) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const visible = filterProductRows(rows, { query, department });
  const filtered = query.trim() !== "" || department !== "";

  function clearFilters() {
    setQuery("");
    setDepartment("");
  }

  return (
    <>
      <form
        role="search"
        aria-label="Filter products"
        onSubmit={(event) => event.preventDefault()}
        className="mb-4 flex flex-wrap items-end gap-3"
      >
        <div className="min-w-0 flex-[1_1_260px]">
          <label htmlFor="product-filter" className="field-label">
            Filter
          </label>
          <input
            id="product-filter"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={100}
            autoComplete="off"
            placeholder="Name, brand, category or id"
            className="input h-11"
          />
        </div>
        <div className="min-w-0 flex-[1_1_200px] sm:max-w-[260px]">
          <label htmlFor="product-department" className="field-label">
            Department
          </label>
          <select
            id="product-department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="input h-11 cursor-pointer"
          >
            <option value="">All departments ({rows.length})</option>
            {departments.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.name} ({option.count})
              </option>
            ))}
          </select>
        </div>
      </form>

      <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
        <p aria-live="polite" className="text-muted">
          Showing {formatCount(visible.length)} of {formatCount(rows.length)} products
        </p>
        {filtered && (
          <button type="button" onClick={clearFilters} className="text-accent cursor-pointer underline">
            Clear filters
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="border-line-2 rounded-md border px-[18px] py-10 text-center">
          <p className="text-sm font-semibold">No products match these filters.</p>
          <p className="text-muted mt-1 text-[13px]">Try fewer words, or another department.</p>
        </div>
      ) : (
        <DataTable
          label="Products"
          minWidth="min-w-[920px]"
          head={
            <>
              <th scope="col" className={`${th} w-14`}>
                ID
              </th>
              <th scope="col" className={th}>
                Name
              </th>
              <th scope="col" className={th}>
                Brand
              </th>
              <th scope="col" className={th}>
                Department
              </th>
              <th scope="col" className={`${th} text-right`}>
                Price
              </th>
              <th scope="col" className={`${th} text-right`}>
                Compare at
              </th>
              <th scope="col" className={`${th} text-right`}>
                Rating
              </th>
              <th scope="col" className={`${th} text-right`}>
                Reviews
              </th>
              <th scope="col" className={th}>
                <span className="sr-only">Store page</span>
              </th>
            </>
          }
        >
          {visible.map((row) => (
            <tr key={row.id} className="hover:bg-canvas">
              <td className={`${td} text-muted font-mono text-[12.5px]`}>{row.id}</td>
              <td className={`${td} min-w-[240px]`}>
                <span className="font-medium">{row.name}</span>
                {row.category && <span className="text-subtle mt-0.5 block text-[12.5px]">{row.category}</span>}
              </td>
              <td className={`${td} whitespace-nowrap`}>{row.brand}</td>
              <td className={`${td} whitespace-nowrap`}>{row.department}</td>
              <td className={`${td} text-right whitespace-nowrap tabular-nums`}>{formatPrice(row.price)}</td>
              <td className={`${td} text-right whitespace-nowrap tabular-nums`}>
                {row.compareAt === null ? (
                  <span className="text-subtle">—</span>
                ) : (
                  <span className="text-muted line-through">{formatPrice(row.compareAt)}</span>
                )}
              </td>
              <td className={`${td} text-right tabular-nums`}>{row.rating.toFixed(1)}</td>
              <td className={`${td} text-right tabular-nums`}>{formatCount(row.reviews)}</td>
              <td className={`${td} text-right`}>
                <ZoneLink href={`/products/${row.id}`} className="text-accent whitespace-nowrap hover:underline">
                  View<span className="sr-only"> {row.name} in the store</span>
                </ZoneLink>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

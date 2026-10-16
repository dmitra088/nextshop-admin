// Rows for the admin products table, built on the server from web-kit's mock catalog. Phase 2's catalog service replaces
// the data, not this shape.

import { products, type Product } from "@dmitra088/nextshop-web-kit/commerce/catalog";
import { departments, resolveTaxonomy } from "@dmitra088/nextshop-web-kit/commerce/taxonomy";
import type { DepartmentOption, ProductRow } from "./product-filter";

export function toProductRow(product: Product): ProductRow {
  const taxonomy = resolveTaxonomy(product.path);
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    departmentSlug: product.path[0],
    department: taxonomy?.department.name ?? product.path[0],
    category: [taxonomy?.category?.name, taxonomy?.subcategory?.name].filter(Boolean).join(" · "),
    price: product.price,
    compareAt: product.compareAt ?? null,
    rating: product.rating,
    reviews: product.reviews,
  };
}

/** Every product in catalog order (by id). */
export const productRows = (): ProductRow[] => products.map(toProductRow);

/** Every department in taxonomy order, with how many of `rows` sit in it. */
export const departmentOptions = (rows: readonly ProductRow[]): DepartmentOption[] =>
  departments.map(({ slug, name }) => ({ slug, name, count: rows.filter((row) => row.departmentSlug === slug).length }));

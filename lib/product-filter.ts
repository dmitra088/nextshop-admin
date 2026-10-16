// The products table's row shape and its filter. Kept apart from products.ts (which builds the rows from web-kit's
// catalog on the server) so the client table doesn't bundle the catalog itself.

export type ProductRow = {
  id: string;
  name: string;
  brand: string;
  departmentSlug: string;
  department: string;
  /** "Audio · Headphones"; empty for products filed straight under a department. */
  category: string;
  price: number;
  /** The pre-sale price, or null when the product isn't on sale. */
  compareAt: number | null;
  rating: number;
  reviews: number;
};

export type DepartmentOption = { slug: string; name: string; count: number };

export type ProductFilter = {
  /** Free text: every word has to appear in the id, name, brand, department or category. */
  query: string;
  /** A department slug, or "" for all. */
  department: string;
};

const searchText = (row: ProductRow) =>
  [row.id, row.name, row.brand, row.department, row.category].join(" ").toLowerCase();

export function filterProductRows(rows: readonly ProductRow[], { query, department }: ProductFilter): ProductRow[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    if (department && row.departmentSlug !== department) return false;
    if (terms.length === 0) return true;
    const text = searchText(row);
    return terms.every((term) => text.includes(term));
  });
}

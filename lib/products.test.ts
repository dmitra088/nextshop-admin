import { describe, expect, it } from "vitest";
import { filterProductRows } from "./product-filter";
import { departmentOptions, productRows, toProductRow } from "./products";

const rows = productRows();

describe("productRows", () => {
  it("covers the whole mock catalog in id order", () => {
    expect(rows).toHaveLength(72);
    expect(rows.map((row) => row.id).slice(0, 3)).toEqual(["1", "2", "3"]);
  });

  it("names the department and category of each product", () => {
    expect(rows[0]).toEqual({
      id: "1",
      name: "Studio Over-Ear Monitor, matte black",
      brand: "Aurelis Audio",
      departmentSlug: "electronics",
      department: "Electronics",
      category: "Audio · Headphones",
      price: 248,
      compareAt: 299,
      rating: 4.4,
      reviews: 1284,
    });
    expect(rows.find((row) => row.id === "2")?.compareAt).toBeNull();
  });

  it("falls back to the slug for a department the taxonomy doesn't know", () => {
    const row = toProductRow({ id: "x", name: "X", brand: "B", price: 1, rating: 4, reviews: 1, path: ["mystery"] });
    expect(row.department).toBe("mystery");
    expect(row.category).toBe("");
  });
});

describe("departmentOptions", () => {
  it("lists all twelve departments with their product counts", () => {
    const options = departmentOptions(rows);
    expect(options).toHaveLength(12);
    expect(options[0]).toMatchObject({ slug: "electronics", name: "Electronics" });
    expect(options.reduce((sum, option) => sum + option.count, 0)).toBe(72);
  });
});

describe("filterProductRows", () => {
  it("returns everything for an empty filter", () => {
    expect(filterProductRows(rows, { query: "  ", department: "" })).toHaveLength(72);
  });

  it("matches every word, case-insensitively, across name, brand and category", () => {
    const names = filterProductRows(rows, { query: "aurelis HEADPHONE", department: "" }).map((row) => row.id);
    expect(names).toContain("1");
    expect(names.every((id) => rows.find((row) => row.id === id)?.brand === "Aurelis Audio")).toBe(true);
  });

  it("matches ids", () => {
    expect(filterProductRows(rows, { query: "72", department: "" }).map((row) => row.id)).toContain("72");
  });

  it("narrows to a department, with or without text", () => {
    const pets = filterProductRows(rows, { query: "", department: "pets" });
    expect(pets.length).toBeGreaterThan(0);
    expect(pets.every((row) => row.departmentSlug === "pets")).toBe(true);
    expect(filterProductRows(rows, { query: "skillet", department: "pets" })).toEqual([]);
    expect(filterProductRows(rows, { query: "skillet", department: "home" }).map((row) => row.name)).toEqual([
      "Cast Iron Skillet, 26 cm",
    ]);
  });
});

import ZoneNavLink from "@dmitra088/nextshop-web-kit/ui/zone-nav-link";
import ChipRow from "./chip-row";

/** One entry per dashboard page, in route order. "Overview" is exact so it isn't lit on every /admin/* page. */
const ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
];

/**
 * The dashboard nav, styled after the design's account nav (lines 227-247): a labelled list in the left column, and
 * below md a full-bleed row of chips above the page, ruled off from it.
 */
export default function AdminNav({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      // The gutters are the list's own padding (it's max-content wide), so the row can scroll past the last chip.
      <ChipRow label="Admin" className="border-line-1 -mx-4 -mt-1 mb-[18px] overflow-x-auto border-b pb-3">
        <ul className="flex w-max gap-2 px-4">
          {ITEMS.map((item) => (
            <li key={item.href} className="flex-none">
              <ZoneNavLink
                href={item.href}
                exact={item.exact}
                className="flex min-h-10 items-center rounded-full border px-[15px] text-[13px] whitespace-nowrap"
                activeClassName="border-ink bg-ink text-on-ink font-semibold"
                inactiveClassName="border-line-3 text-muted hover:border-ink hover:text-ink"
              >
                {item.label}
              </ZoneNavLink>
            </li>
          ))}
        </ul>
      </ChipRow>
    );
  }

  return (
    <nav aria-label="Admin">
      <p className="label-mono mb-2.5">Dashboard</p>
      <ul className="flex flex-col gap-1">
        {ITEMS.map((item) => (
          <li key={item.href}>
            <ZoneNavLink
              href={item.href}
              exact={item.exact}
              className="flex min-h-11 items-center rounded px-3 py-[11px] text-sm"
              activeClassName="bg-wash font-semibold text-ink"
              inactiveClassName="text-muted hover:bg-canvas hover:text-ink"
            >
              {item.label}
            </ZoneNavLink>
          </li>
        ))}
      </ul>
      <div className="border-line-1 mt-3.5 border-t px-3 pt-4">
        <p className="label-mono">Phase 1</p>
        <p className="text-subtle mt-2 text-[12.5px] leading-[1.6]">
          Read-only. Editing arrives with the catalog and order services.
        </p>
      </div>
    </nav>
  );
}

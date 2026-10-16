import type { ReactNode } from "react";

/** Header and body cell classes shared by the dashboard tables. Numeric columns add `text-right tabular-nums`. */
export const th = "bg-canvas text-muted px-4 py-3 text-[12.5px] font-semibold whitespace-nowrap";
export const td = "px-4 py-3 align-top";

/**
 * A bordered table that scrolls sideways on narrow screens instead of squeezing its columns. The scroller is a labelled,
 * focusable region so keyboard users can scroll it too. It's `relative` so absolutely positioned descendants (the
 * sr-only labels) are clipped by it rather than widening the whole page.
 */
export default function DataTable({
  label,
  minWidth = "min-w-[720px]",
  head,
  children,
}: {
  /** Names the table (its caption) and the scroll region. */
  label: string;
  /** A Tailwind min-width class for the table. */
  minWidth?: string;
  head: ReactNode;
  children: ReactNode;
}) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="border-line-2 relative overflow-x-auto rounded-md border">
      <table className={`w-full border-collapse text-left text-[13.5px] ${minWidth}`}>
        <caption className="sr-only">{label}</caption>
        <thead className="border-line-1 border-b">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-line-1 divide-y">{children}</tbody>
      </table>
    </div>
  );
}

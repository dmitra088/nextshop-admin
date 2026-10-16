"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

const GUTTER = 16;

/**
 * The scroller for the mobile chip nav. At 375px the four chips are a little wider than the screen, so after each
 * navigation it scrolls the row (never the page) just enough to show the current page's chip in full.
 */
export default function ChipRow({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const row = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const nav = row.current;
    const chip = nav?.querySelector<HTMLElement>("[aria-current]");
    // Hidden at md and up (no offsetParent): nothing to scroll.
    if (!nav || !chip || nav.offsetParent === null) return;
    const navBox = nav.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    if (chipBox.right > navBox.right - GUTTER) nav.scrollLeft += chipBox.right - navBox.right + GUTTER;
    else if (chipBox.left < navBox.left + GUTTER) nav.scrollLeft -= navBox.left + GUTTER - chipBox.left;
  }, [pathname]);

  return (
    <nav ref={row} aria-label={label} className={className}>
      {children}
    </nav>
  );
}

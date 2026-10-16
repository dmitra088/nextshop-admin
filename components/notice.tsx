import type { ReactNode } from "react";

/** A bordered aside with a bold lead, like the sign-in page's "Just tracking a parcel?" box (design lines 589-591). */
export default function Notice({ lead, children }: { lead: ReactNode; children: ReactNode }) {
  return (
    <p className="border-line-2 text-muted mb-6 max-w-[80ch] rounded-[5px] border px-[18px] py-4 text-[13px] leading-[1.6]">
      <strong className="text-ink font-semibold">{lead}</strong> {children}
    </p>
  );
}

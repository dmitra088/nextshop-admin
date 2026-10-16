import type { ReactNode } from "react";

/** A dashboard page's title block: mono eyebrow, the account pages' 28px heading, and an optional muted line. */
export default function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <p className="label-mono">{eyebrow}</p>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-pretty">{title}</h1>
      {children && <p className="text-muted max-w-[70ch] text-sm leading-[1.6]">{children}</p>}
    </div>
  );
}

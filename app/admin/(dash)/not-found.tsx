import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";

// Unknown pages under /admin, inside the admin shell (the catch-all route checks for an admin first). Copy and spacing
// follow the design's 404 (lines 1218-1229), with the dashboard as the way back.
export default function AdminNotFound() {
  return (
    <div className="flex max-w-[560px] flex-col items-start gap-4 py-10">
      <p className="label-mono tracking-[0.14em]">404</p>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-pretty">We couldn&apos;t find that page.</h1>
      <p className="text-muted text-sm leading-[1.6]">
        It may have moved, or the link may be mistyped. The dashboard pages are in the menu.
      </p>
      <div className="mt-1 flex flex-wrap gap-3">
        <ZoneLink href="/admin" className="btn btn-primary">
          Go to the overview
        </ZoneLink>
      </div>
    </div>
  );
}

"use client";

// A dashboard page failed, most often because auth-service didn't answer and requireAdmin() fails closed (an error,
// never a sign-in redirect). Rendered inside the admin shell, so the nav stays and Try again re-runs the page.
export default function DashboardError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex max-w-[560px] flex-col items-start gap-4 py-10">
      <p className="label-mono">Error</p>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-pretty">This page couldn&apos;t load.</h1>
      <p className="text-muted text-sm leading-[1.6]">
        Usually that means the sign-in service didn&apos;t answer, so your admin access couldn&apos;t be checked. Try
        again in a moment.
      </p>
      <button type="button" onClick={retry} className="btn btn-primary">
        Try again
      </button>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Re-renders the current page's Server Components, e.g. to ask auth-service again after a failure. */
export default function RetryButton({ className = "btn btn-secondary btn-sm" }: { className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
      className={`${className} disabled:opacity-70`}
    >
      {pending ? "Trying again…" : "Try again"}
    </button>
  );
}

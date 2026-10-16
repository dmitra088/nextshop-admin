"use client";

import ErrorContent from "@dmitra088/nextshop-web-kit/ui/error-content";

// Errors anywhere below the root layout that no nearer boundary catches land here, so the root layout (and with it the
// chosen theme) stays in place. Errors inside the dashboard are caught by app/admin/(dash)/error.tsx, in the shell.
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorContent retry={retry} />;
}

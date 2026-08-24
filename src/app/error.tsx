"use client";

import { ErrorState } from "@/components/states/error-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState onRetry={reset} />;
}

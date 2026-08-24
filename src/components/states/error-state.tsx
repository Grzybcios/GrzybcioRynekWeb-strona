"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/locale";
import { cn } from "@/lib/utils";

export function ErrorState({
  title,
  description,
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card/50 px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title ?? t("errors.loadListings")}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {description ?? t("errors.retryHint")}
      </p>
      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          {t("errors.retry")}
        </Button>
      ) : null}
    </div>
  );
}

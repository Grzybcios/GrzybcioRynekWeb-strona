"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n/locale";
import { cn } from "@/lib/utils";

export function SearchBar({
  value,
  onChange,
  className,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  autoFocus?: boolean;
}) {
  const { t } = useI18n();

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("search.placeholder")}
        className="h-12 rounded-2xl border-border/80 bg-card/80 pr-10 pl-10 text-sm shadow-[0_8px_24px_rgba(0,0,0,0.12)] md:text-sm"
        autoFocus={autoFocus}
        aria-label={t("search.label")}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label={t("search.clear")}
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

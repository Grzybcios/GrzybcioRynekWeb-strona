"use client";

import { useI18n } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n";

const OPTIONS: Locale[] = ["en", "pl"];

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      className={cn(
        "flex rounded-lg border border-border/70 bg-background/60 p-0.5",
        compact && "w-full",
      )}
      role="group"
      aria-label={t("lang.switchTo")}
    >
      {OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLocale(option)}
          className={cn(
            "flex-1 rounded-md px-2 py-1 text-[11px] font-semibold tracking-wide uppercase transition-colors",
            locale === option
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
          aria-pressed={locale === option}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

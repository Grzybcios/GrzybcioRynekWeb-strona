"use client";

import { cn } from "@/lib/utils";
import { getSiteName } from "@/lib/site";
import { useI18n } from "@/i18n/locale";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-8", className)}
    >
      <rect x="4" y="14" width="24" height="13" rx="3" fill="#2a322c" stroke="#3d4a40" />
      <rect x="7" y="17" width="18" height="7" rx="1.5" fill="#1b211d" />
      <path
        d="M8 14c0-5 3.2-9 8-9s8 4 8 9"
        stroke="#6fbf7a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="20.5" r="1.6" fill="#6fbf7a" />
      <path d="M6 14h20" stroke="#4a5a4e" strokeWidth="1.4" />
    </svg>
  );
}

export function BrandWordmark({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();

  return (
    <span className="flex items-center gap-2.5">
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          {getSiteName()}
        </span>
        {!compact && (
          <span className="mt-0.5 text-[11px] text-muted-foreground">{t("brand.subtitle")}</span>
        )}
      </span>
    </span>
  );
}

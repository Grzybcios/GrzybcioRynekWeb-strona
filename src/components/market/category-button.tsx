"use client";

import { MinecraftItemImage } from "@/components/market/minecraft-item-image";
import type { MarketCategory } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function CategoryButton({
  category,
  active,
  onClick,
}: {
  category: MarketCategory;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors",
        active
          ? "bg-primary/12 text-foreground ring-1 ring-primary/25"
          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
      )}
    >
      <MinecraftItemImage material={category.iconMaterial} size={28} className="rounded-lg" />
      <span className="min-w-0 flex-1 truncate">{category.label}</span>
      <span className={cn("text-[11px]", active ? "text-primary" : "text-muted-foreground/80")}>
        {category.count}
      </span>
    </button>
  );
}

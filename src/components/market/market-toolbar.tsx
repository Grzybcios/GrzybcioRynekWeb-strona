"use client";

import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORT_VALUES } from "@/lib/market/constants";
import { useI18n } from "@/i18n/locale";
import type { SortMode, ViewMode } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function MarketToolbar({
  sort,
  view,
  total,
  onSortChange,
  onViewChange,
}: {
  sort: SortMode;
  view: ViewMode;
  total: number;
  onSortChange: (sort: SortMode) => void;
  onViewChange: (view: ViewMode) => void;
}) {
  const { t, pluralize } = useI18n();
  const sortItems = SORT_VALUES.map((value) => ({ value, label: t(`sort.${value}`) }));

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{pluralize(total, "market.listingCount")}</p>
      <div className="flex items-center gap-2">
        <Select
          value={sort}
          onValueChange={(value) => onSortChange(value as SortMode)}
          items={sortItems}
        >
          <SelectTrigger className="min-w-44 rounded-xl">
            <SelectValue placeholder={t("market.sort")} />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {sortItems.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex rounded-xl border border-border/80 bg-card/70 p-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("market.viewGrid")}
            className={cn(view === "grid" && "bg-muted")}
            onClick={() => onViewChange("grid")}
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("market.viewList")}
            className={cn(view === "list" && "bg-muted")}
            onClick={() => onViewChange("list")}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

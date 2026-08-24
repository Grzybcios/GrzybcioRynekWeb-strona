"use client";

import { CategoryButton } from "@/components/market/category-button";
import { MarketFilters, type MarketFilterValues } from "@/components/market/market-filters";
import { useI18n } from "@/i18n/locale";
import type { MarketCategory, MarketCategoryId } from "@/lib/market/types";

export function CategorySidebar({
  categories,
  active,
  onSelect,
  filters,
  sellers,
  onFiltersChange,
}: {
  categories: MarketCategory[];
  active: MarketCategoryId;
  onSelect: (id: MarketCategoryId) => void;
  filters: MarketFilterValues;
  sellers: string[];
  onFiltersChange: (patch: Partial<MarketFilterValues>) => void;
}) {
  const { t, categoryName } = useI18n();

  return (
    <aside className="space-y-6">
      <section id="categories">
        <p className="mb-2 px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {t("market.categories")}
        </p>
        <div className="space-y-0.5">
          {categories.map((category) => (
            <CategoryButton
              key={category.id}
              category={{ ...category, label: categoryName(category.id, category.label) }}
              active={active === category.id}
              onClick={() => onSelect(category.id)}
            />
          ))}
        </div>
      </section>
      <section>
        <p className="mb-3 px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {t("market.filters")}
        </p>
        <MarketFilters values={filters} sellers={sellers} onChange={onFiltersChange} />
      </section>
    </aside>
  );
}

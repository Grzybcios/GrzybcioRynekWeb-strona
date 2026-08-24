"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { MinecraftItemImage } from "@/components/market/minecraft-item-image";
import { PlayerLink } from "@/components/market/player-link";
import { SearchBar } from "@/components/market/search-bar";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { useFormat } from "@/hooks/use-format";
import { useI18n } from "@/i18n/locale";
import { getCategories, getTransactions } from "@/lib/market/api";
import type { MarketCategory, MarketCategoryId, MarketTransaction } from "@/lib/market/types";

export default function HistoryPage() {
  const { t, categoryName, errorMessage } = useI18n();
  const { formatAmount, formatPrice, formatRelative } = useFormat();
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search, 250);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [category, setCategory] = useState<MarketCategoryId>("ALL");
  const [items, setItems] = useState<MarketTransaction[]>([]);
  const [categories, setCategories] = useState<MarketCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const min = minPrice ? Number(minPrice) : undefined;
  const max = maxPrice ? Number(maxPrice) : undefined;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getTransactions({
          search: debounced,
          category,
          minPrice: min,
          maxPrice: max,
        });
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "history.loadError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debounced, category, min, max, errorMessage]);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const categoryItems = categories.map((item) => ({
    value: item.id,
    label: categoryName(item.id, item.label),
  }));

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("history.title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("history.subtitle")}</p>

      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_140px_140px_200px]">
        <SearchBar value={search} onChange={setSearch} />
        <div className="space-y-1">
          <Label className="sr-only">{t("market.min")}</Label>
          <Input
            placeholder={t("history.minPrice")}
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value.replace(/[^\d]/g, ""))}
          />
        </div>
        <div className="space-y-1">
          <Label className="sr-only">{t("market.max")}</Label>
          <Input
            placeholder={t("history.maxPrice")}
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value.replace(/[^\d]/g, ""))}
          />
        </div>
        <Select
          value={category}
          onValueChange={(value) => setCategory(value as MarketCategoryId)}
          items={categoryItems}
        >
          <SelectTrigger className="w-full rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoryItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6">
        {error ? (
          <ErrorState title={error} onRetry={() => setSearch((value) => value)} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-16 rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<History className="size-5" />}
            title={t("history.emptyTitle")}
            description={t("history.emptyDescription")}
            actionLabel={t("history.clearFilters")}
            onAction={() => {
              setSearch("");
              setMinPrice("");
              setMaxPrice("");
              setCategory("ALL");
            }}
          />
        ) : (
          <div className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/80 bg-card/70">
            {items.map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
                <MinecraftItemImage
                  itemId={tx.item.id}
                  material={tx.item.material}
                  nexoId={tx.item.nexoId}
                  oraxenId={tx.item.oraxenId}
                  displayName={tx.item.displayName}
                  size={40}
                  className="rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {tx.item.displayName} ×{formatAmount(tx.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <PlayerLink username={tx.sellerName} />
                    <span> → </span>
                    <PlayerLink username={tx.buyerName} />
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatPrice(tx.price)}</p>
                  <p className="text-xs text-muted-foreground">{formatRelative(tx.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

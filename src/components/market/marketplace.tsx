"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useMarketEvents } from "@/hooks/use-market-events";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PackageSearch, SearchX, SlidersHorizontal } from "lucide-react";
import { CategorySidebar } from "@/components/market/category-sidebar";
import { ListingCard } from "@/components/market/listing-card";
import { MarketHero } from "@/components/market/market-hero";
import { MarketPagination } from "@/components/market/market-pagination";
import { MarketToolbar } from "@/components/market/market-toolbar";
import { SearchBar } from "@/components/market/search-bar";
import { type MarketFilterValues } from "@/components/market/market-filters";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { ListingGridSkeleton } from "@/components/states/skeletons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import {
  getCategories,
  getListings,
  getMarketStats,
  getSellers,
} from "@/lib/market/api";
import { PAGE_SIZE } from "@/lib/market/constants";
import { useI18n } from "@/i18n/locale";
import type {
  MarketCategory,
  MarketCategoryId,
  MarketListing,
  MarketStats,
  SortMode,
  ViewMode,
} from "@/lib/market/types";
import { cn } from "@/lib/utils";

function parseSort(value: string | null): SortMode {
  const allowed: SortMode[] = [
    "CHEAPEST",
    "EXPENSIVE",
    "NEWEST",
    "OLDEST",
    "MOST_AMOUNT",
    "LEAST_AMOUNT",
  ];
  return allowed.includes(value as SortMode) ? (value as SortMode) : "CHEAPEST";
}

function parseCategory(value: string | null): MarketCategoryId {
  const allowed: MarketCategoryId[] = [
    "ALL",
    "TOOLS",
    "WEAPONS",
    "ARMOR",
    "BLOCKS",
    "FOOD",
    "FARMING",
    "REDSTONE",
    "DECORATIONS",
    "POTIONS",
    "ENCHANTED_BOOKS",
    "OTHER",
  ];
  return allowed.includes(value as MarketCategoryId) ? (value as MarketCategoryId) : "ALL";
}

export function Marketplace() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t, errorMessage } = useI18n();

  const category = parseCategory(searchParams.get("category"));
  const sort = parseSort(searchParams.get("sort"));
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const view: ViewMode = searchParams.get("view") === "list" ? "list" : "grid";
  const urlSearch = searchParams.get("q") ?? "";
  const minPrice = searchParams.get("min") ?? "";
  const maxPrice = searchParams.get("max") ?? "";
  const seller = searchParams.get("seller") ?? "";
  const itemType = (searchParams.get("type") as MarketFilterValues["itemType"]) || "all";
  const customOnly = searchParams.get("custom") === "1";
  const activeOnly = searchParams.get("active") !== "0";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [syncedSearch, setSyncedSearch] = useState(urlSearch);
  if (urlSearch !== syncedSearch) {
    setSyncedSearch(urlSearch);
    setSearchInput(urlSearch);
  }
  const debouncedSearch = useDebounce(searchInput, 250);

  const [listings, setListings] = useState<MarketListing[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<MarketCategory[]>([]);
  const [sellers, setSellers] = useState<string[]>([]);
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value == null || value === "" || value === "ALL" || value === "all" || value === "0") {
          if (key === "active" && value === "0") {
            next.set("active", "0");
            continue;
          }
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (!("page" in patch)) next.delete("page");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    if (debouncedSearch !== urlSearch) {
      updateParams({ q: debouncedSearch || null });
    }
  }, [debouncedSearch, urlSearch, updateParams]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const [result, categoryList, sellerList, marketStats] = await Promise.all([
          getListings({
            search: urlSearch,
            category,
            sort,
            page,
            pageSize: PAGE_SIZE,
            minPrice: minPrice ? Number(minPrice) : undefined,
            maxPrice: maxPrice ? Number(maxPrice) : undefined,
            seller: seller || undefined,
            itemType,
            customOnly,
            activeOnly,
          }),
          getCategories(),
          getSellers(),
          getMarketStats(),
        ]);
        if (cancelled) return;
        setListings(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setCategories(categoryList);
        setSellers(sellerList);
        setStats(marketStats);
      } catch (err) {
        if (!cancelled) {
          setError(errorMessage(err, "errors.loadListings"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    urlSearch,
    category,
    sort,
    page,
    minPrice,
    maxPrice,
    seller,
    itemType,
    customOnly,
    activeOnly,
    refresh,
    errorMessage,
  ]);

  const onMarketEvent = useCallback((event: { event: string; listingId?: number }) => {
    if (
      event.event === "LISTING_CREATED" ||
      event.event === "LISTING_REMOVED" ||
      event.event === "LISTING_SOLD" ||
      event.event === "LISTING_EXPIRED"
    ) {
      setRefresh((value) => value + 1);
    }
  }, []);
  useMarketEvents(onMarketEvent);

  const filters: MarketFilterValues = useMemo(
    () => ({ minPrice, maxPrice, seller, itemType, customOnly, activeOnly }),
    [minPrice, maxPrice, seller, itemType, customOnly, activeOnly],
  );

  function onFiltersChange(patch: Partial<MarketFilterValues>) {
    updateParams({
      min: patch.minPrice === undefined ? minPrice : patch.minPrice || null,
      max: patch.maxPrice === undefined ? maxPrice : patch.maxPrice || null,
      seller: patch.seller === undefined ? seller : patch.seller || null,
      type: patch.itemType === undefined ? itemType : patch.itemType === "all" ? null : patch.itemType,
      custom: patch.customOnly === undefined ? (customOnly ? "1" : null) : patch.customOnly ? "1" : null,
      active:
        patch.activeOnly === undefined ? (activeOnly ? null : "0") : patch.activeOnly ? null : "0",
    });
  }

  const emptyDueToSearch = Boolean(urlSearch || minPrice || maxPrice || seller || customOnly || category !== "ALL");

  return (
    <div>
      <MarketHero stats={stats} />
      <SearchBar value={searchInput} onChange={setSearchInput} className="mb-5" />

      <div className="mb-4 flex items-center justify-between lg:hidden">
        <Button variant="outline" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal className="size-4" />
          {t("market.filtersAndCategories")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <CategorySidebar
            categories={categories}
            active={category}
            onSelect={(id) => updateParams({ category: id })}
            filters={filters}
            sellers={sellers}
            onFiltersChange={onFiltersChange}
          />
        </div>

        <div>
          <MarketToolbar
            sort={sort}
            view={view}
            total={total}
            onSortChange={(value) => updateParams({ sort: value === "CHEAPEST" ? null : value })}
            onViewChange={(value) => updateParams({ view: value === "grid" ? null : value })}
          />

          <div className="mt-4">
            {error ? (
              <ErrorState title={error} onRetry={() => setRefresh((value) => value + 1)} />
            ) : loading ? (
              <ListingGridSkeleton view={view} />
            ) : listings.length === 0 ? (
              <EmptyState
                icon={emptyDueToSearch ? <SearchX className="size-5" /> : <PackageSearch className="size-5" />}
                title={emptyDueToSearch ? t("market.noResultsTitle") : t("market.emptyTitle")}
                description={
                  emptyDueToSearch ? t("market.noResultsDescription") : t("market.emptyDescription")
                }
                actionLabel={emptyDueToSearch ? t("market.clearFilters") : undefined}
                onAction={
                  emptyDueToSearch
                    ? () => {
                        setSearchInput("");
                        router.replace(pathname);
                      }
                    : undefined
                }
              />
            ) : (
              <div
                className={cn(
                  view === "grid"
                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                    : "flex flex-col gap-2",
                )}
              >
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} view={view} />
                ))}
              </div>
            )}
          </div>

          {!loading && !error ? (
            <MarketPagination
              page={page}
              totalPages={totalPages}
              onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
            />
          ) : null}
        </div>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="left" className="w-[320px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("market.filters")}</SheetTitle>
          </SheetHeader>
          <div className="px-3 pb-6">
            <CategorySidebar
              categories={categories}
              active={category}
              onSelect={(id) => {
                updateParams({ category: id });
                setFiltersOpen(false);
              }}
              filters={filters}
              sellers={sellers}
              onFiltersChange={onFiltersChange}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { MinecraftItemImage } from "@/components/market/minecraft-item-image";
import { PlayerLink } from "@/components/market/player-link";
import { StatsCard } from "@/components/market/stats-card";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { StatsSkeleton } from "@/components/states/skeletons";
import {
  getMarketStats,
  getMostExpensiveTransactions,
  getPopularItems,
  getTopSellerRanks,
} from "@/lib/market/api";
import { useFormat } from "@/hooks/use-format";
import { useI18n } from "@/i18n/locale";
import type { MarketStats, MarketTransaction, PopularItem, TopSeller } from "@/lib/market/types";

export default function StatsPage() {
  const { t, errorMessage } = useI18n();
  const { formatAmount, formatCompactPrice, formatPrice, formatRelative } = useFormat();
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [popular, setPopular] = useState<PopularItem[]>([]);
  const [sellers, setSellers] = useState<TopSeller[]>([]);
  const [expensive, setExpensive] = useState<MarketTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const [marketStats, items, topSellers, deals] = await Promise.all([
          getMarketStats(),
          getPopularItems(),
          getTopSellerRanks(),
          getMostExpensiveTransactions(),
        ]);
        if (cancelled) return;
        setStats(marketStats);
        setPopular(items);
        setSellers(topSellers);
        setExpensive(deals);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "stats.loadError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh, errorMessage]);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("stats.title")}</h1>
        <div className="mt-6">
          <StatsSkeleton />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("stats.title")}</h1>
        <ErrorState
          className="mt-6"
          title={error || t("stats.emptyTitle")}
          onRetry={() => setRefresh((value) => value + 1)}
        />
      </div>
    );
  }

  if (stats.totalTransactions === 0) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("stats.title")}</h1>
        <EmptyState
          className="mt-6"
          icon={<BarChart3 className="size-5" />}
          title={t("stats.emptyTitle")}
          description={t("stats.emptyDescription")}
          actionLabel={t("stats.goToMarket")}
          actionHref="/"
        />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("stats.title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("stats.subtitle")}</p>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">{t("stats.market")}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatsCard label={t("stats.activeListings")} value={formatAmount(stats.activeListings)} />
          <StatsCard label={t("stats.transactions")} value={formatAmount(stats.totalTransactions)} />
          <StatsCard label={t("stats.volume")} value={formatCompactPrice(stats.volume)} />
          <StatsCard label={t("stats.averageTransaction")} value={formatPrice(stats.averageTransaction)} />
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/80 bg-card/70 p-4">
          <h2 className="text-sm font-semibold">{t("stats.popularItems")}</h2>
          <ol className="mt-4 space-y-3">
            {popular.map((item) => (
              <li key={item.itemId} className="flex items-center gap-3">
                <span className="w-5 text-xs text-muted-foreground">{item.rank}.</span>
                <MinecraftItemImage material={item.material} size={32} className="rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.displayName}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("stats.pieces", { count: formatAmount(item.soldAmount) })}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-border/80 bg-card/70 p-4">
          <h2 className="text-sm font-semibold">{t("stats.topSellers")}</h2>
          <ol className="mt-4 space-y-3">
            {sellers.map((seller) => (
              <li key={seller.uuid} className="flex items-center gap-3">
                <span className="w-5 text-xs text-muted-foreground">{seller.rank}.</span>
                <div className="min-w-0 flex-1">
                  <PlayerLink username={seller.username} className="text-sm font-medium text-foreground" />
                  <p className="text-xs text-muted-foreground">
                    {t("stats.soldCount", { count: formatAmount(seller.soldCount) })}
                  </p>
                </div>
                <span className="text-sm font-medium">{formatPrice(seller.volume)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-border/80 bg-card/70 p-4">
        <h2 className="text-sm font-semibold">{t("stats.expensiveDeals")}</h2>
        <div className="mt-4 divide-y divide-border/60">
          {expensive.map((tx) => (
            <Link
              key={tx.id}
              href={`/market/listing/${tx.listingId}`}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 hover:bg-muted/20"
            >
              <MinecraftItemImage
                itemId={tx.item.id}
                material={tx.item.material}
                nexoId={tx.item.nexoId}
                oraxenId={tx.item.oraxenId}
                displayName={tx.item.displayName}
                size={36}
                className="rounded-lg"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{tx.item.displayName}</p>
                <p className="text-xs text-muted-foreground">
                  {tx.sellerName} → {tx.buyerName} · {formatRelative(tx.timestamp)}
                </p>
              </div>
              <span className="text-sm font-semibold">{formatPrice(tx.price)}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

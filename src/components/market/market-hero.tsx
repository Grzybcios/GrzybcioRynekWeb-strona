"use client";

import { useI18n } from "@/i18n/locale";
import { useFormat } from "@/hooks/use-format";
import { getCustomTagline, getSiteName } from "@/lib/site";
import type { MarketStats } from "@/lib/market/types";

export function MarketHero({ stats }: { stats?: MarketStats | null }) {
  const { t } = useI18n();
  const { formatAmount, formatCompactPrice } = useFormat();

  return (
    <section className="mb-6">
      <p className="text-xs font-medium tracking-[0.18em] text-primary/80 uppercase">
        {t("site.playerMarket")}
      </p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{getSiteName()}</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
        {getCustomTagline() || t("site.tagline")}
      </p>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span>
          <strong className="font-medium text-foreground">
            {stats ? formatAmount(stats.activeListings) : "—"}
          </strong>{" "}
          {t("market.activeListings")}
        </span>
        <span>
          <strong className="font-medium text-foreground">
            {stats ? formatAmount(stats.totalTransactions) : "—"}
          </strong>{" "}
          {t("market.itemsSold")}
        </span>
        <span>
          <strong className="font-medium text-foreground">
            {stats ? formatCompactPrice(stats.volume) : "—"}
          </strong>{" "}
          {t("market.marketVolume")}
        </span>
      </div>
    </section>
  );
}

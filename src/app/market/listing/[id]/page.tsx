"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Package } from "lucide-react";
import { MinecraftItemImage } from "@/components/market/minecraft-item-image";
import { PlayerLink } from "@/components/market/player-link";
import { Price, UnitPrice } from "@/components/market/price";
import { PriceChart } from "@/components/market/price-chart";
import { EmptyState } from "@/components/states/empty-state";
import { ListingDetailSkeleton } from "@/components/states/skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorites";
import { useFormat } from "@/hooks/use-format";
import { useMarketEvents } from "@/hooks/use-market-events";
import { useI18n } from "@/i18n/locale";
import { getListing, getPriceHistory } from "@/lib/market/api";
import { romanLevel } from "@/lib/format";
import type { MarketListing, PriceHistory } from "@/lib/market/types";

export default function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listingId = Number(id);
  const { isFavorite, toggle } = useFavorites();
  const { t, errorMessage } = useI18n();
  const { formatAmount, formatDate } = useFormat();
  const [listing, setListing] = useState<MarketListing | null>(null);
  const [history, setHistory] = useState<PriceHistory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getListing(listingId);
        if (cancelled) return;
        setListing(data);
        const priceHistory = await getPriceHistory(data.item.id).catch(() => null);
        if (!cancelled) setHistory(priceHistory);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "listing.loadError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [listingId, errorMessage]);

  const onMarketEvent = useCallback(
    (event: { event: string; listingId?: number }) => {
      if (event.listingId !== listingId) return;
      if (event.event === "LISTING_SOLD" || event.event === "LISTING_REMOVED" || event.event === "LISTING_EXPIRED") {
        setListing(null);
        setError(t("listing.unavailable"));
      }
    },
    [listingId, t],
  );
  useMarketEvents(onMarketEvent);

  if (loading) return <ListingDetailSkeleton />;
  if (error || !listing) {
    return (
      <EmptyState
        icon={<Package className="size-5" />}
        title={error || t("listing.notFound")}
        description={t("listing.notFoundDescription")}
        actionLabel={t("listing.back")}
        actionHref="/"
      />
    );
  }

  const favorite = isFavorite(listing.id);
  const item = listing.item;

  return (
    <div>
      <Button nativeButton={false} variant="ghost" className="mb-5 -ml-2" render={<Link href="/" />}>
        <ArrowLeft className="size-4" />
        {t("listing.back")}
      </Button>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex items-center justify-center rounded-2xl border border-border/80 bg-card/80 p-8">
          <MinecraftItemImage
            itemId={item.id}
            texture={item.texture}
            material={item.material}
            nexoId={item.nexoId}
            oraxenId={item.oraxenId}
            displayName={item.displayName}
            size={160}
            className="rounded-2xl"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{item.displayName}</h1>
            {item.custom ? (
              <Badge variant="secondary">{item.source === "nexo" ? "Nexo" : "Oraxen"}</Badge>
            ) : null}
            <Badge variant="outline">#{listing.id}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("listing.pieces", { count: formatAmount(item.amount) })}
          </p>
          <div className="mt-4">
            <Price value={listing.price} size="lg" />
            <div>
              <UnitPrice price={listing.price} amount={item.amount} className="text-sm" />
            </div>
          </div>

          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-2xl border border-border/70 bg-card/70 px-4 py-3">
              <dt className="text-muted-foreground">{t("listing.seller")}</dt>
              <dd className="mt-1 font-medium">
                <PlayerLink username={listing.sellerName} className="text-foreground" />
              </dd>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/70 px-4 py-3">
              <dt className="text-muted-foreground">{t("listing.listed")}</dt>
              <dd className="mt-1 font-medium">{formatDate(listing.createdAt)}</dd>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/70 px-4 py-3">
              <dt className="text-muted-foreground">{t("listing.expires")}</dt>
              <dd className="mt-1 font-medium">{formatDate(listing.expiresAt)}</dd>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/70 px-4 py-3">
              <dt className="text-muted-foreground">{t("listing.material")}</dt>
              <dd className="mt-1 font-medium">{item.material}</dd>
            </div>
          </dl>

          <Button
            className="mt-5"
            variant={favorite ? "secondary" : "default"}
            onClick={() => toggle(listing.id)}
          >
            <Heart className={favorite ? "fill-current" : ""} />
            {favorite ? t("favorites.remove") : t("favorites.add")}
          </Button>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t("listing.itemInfo")}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <InfoBlock title={t("listing.enchants")}>
            {item.enchantments?.length ? (
              <ul className="space-y-1">
                {item.enchantments.map((enchant) => (
                  <li key={enchant.id}>
                    {enchant.name} {romanLevel(enchant.level)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t("listing.noEnchants")}</p>
            )}
          </InfoBlock>
          <InfoBlock title={t("listing.lore")}>
            {item.lore?.length ? (
              <ul className="space-y-1">
                {item.lore.map((line) => (
                  <li key={line}>{line.replace(/§[0-9a-fk-or]/gi, "")}</li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t("listing.noLore")}</p>
            )}
          </InfoBlock>
          <InfoBlock title={t("listing.customItem")}>
            {item.custom ? (
              <div className="space-y-1">
                <p>{item.source === "nexo" ? "Nexo" : "Oraxen"}</p>
                {item.nexoId ? <p className="text-muted-foreground">{item.nexoId}</p> : null}
                {item.oraxenId ? <p className="text-muted-foreground">{item.oraxenId}</p> : null}
              </div>
            ) : (
              <p className="text-muted-foreground">{t("listing.vanillaItem")}</p>
            )}
          </InfoBlock>
          <InfoBlock title={t("listing.durability")}>
            {item.durability ? (
              <p>
                {item.durability.current} / {item.durability.max}
              </p>
            ) : (
              <p className="text-muted-foreground">{t("listing.notApplicable")}</p>
            )}
          </InfoBlock>
        </div>
      </section>

      <section className="mt-8">
        {history ? (
          <PriceChart history={history} />
        ) : (
          <div className="rounded-2xl border border-border/80 bg-card/70 p-4 text-sm text-muted-foreground">
            {t("listing.noPriceHistory")}
          </div>
        )}
      </section>
    </div>
  );
}

function InfoBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card/70 p-4 text-sm">
      <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}

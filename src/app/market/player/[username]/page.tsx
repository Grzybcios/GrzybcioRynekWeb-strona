"use client";

import { use, useEffect, useState } from "react";
import { Star, UserRound } from "lucide-react";
import { ListingCard } from "@/components/market/listing-card";
import { StatsCard } from "@/components/market/stats-card";
import { EmptyState } from "@/components/states/empty-state";
import { ProfileSkeleton } from "@/components/states/skeletons";
import { useFormat } from "@/hooks/use-format";
import { useI18n } from "@/i18n/locale";
import { getPlayerAvatarUrl } from "@/lib/market/textures";
import { getPlayerListings, getPlayerProfile } from "@/lib/market/api";
import type { MarketListing, MarketPlayer } from "@/lib/market/types";

export default function PlayerPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const decoded = decodeURIComponent(username);
  const { t, errorMessage } = useI18n();
  const { formatAmount, formatPrice } = useFormat();
  const [player, setPlayer] = useState<MarketPlayer | null>(null);
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const [profile, offers] = await Promise.all([
          getPlayerProfile(decoded),
          getPlayerListings(decoded),
        ]);
        if (cancelled) return;
        setPlayer(profile);
        setListings(offers);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "player.loadError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [decoded, errorMessage]);

  if (loading) return <ProfileSkeleton />;
  if (error || !player) {
    return (
      <EmptyState
        icon={<UserRound className="size-5" />}
        title={error || t("player.notFound")}
        description={t("player.notFoundDescription")}
        actionLabel={t("listing.back")}
        actionHref="/"
      />
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getPlayerAvatarUrl(player.username, 80)}
          alt=""
          className="size-16 rounded-2xl border border-border/70"
        />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{player.username}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Star className="size-3.5 fill-primary text-primary" />
            <span className="font-medium text-foreground">{player.rating.toFixed(1)}</span>
            <span>({t("player.ratings", { count: player.ratingCount })})</span>
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatsCard label={t("player.sold")} value={formatAmount(player.soldCount)} />
        <StatsCard label={t("player.activeListings")} value={formatAmount(player.activeListings)} />
        <StatsCard label={t("player.totalSales")} value={formatPrice(player.totalSales)} />
        <StatsCard
          label={t("player.rating")}
          value={player.rating.toFixed(1)}
          hint={t("player.reviews", { count: player.ratingCount })}
        />
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t("player.activeOffers")}</h2>
        {listings.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={<UserRound className="size-5" />}
            title={t("player.noOffers")}
            description={t("player.noOffersDescription")}
            actionLabel={t("player.seeMarket")}
            actionHref="/"
          />
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

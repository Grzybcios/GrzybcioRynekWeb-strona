"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { ListingCard } from "@/components/market/listing-card";
import { EmptyState } from "@/components/states/empty-state";
import { ListingGridSkeleton } from "@/components/states/skeletons";
import { useFavorites } from "@/hooks/use-favorites";
import { useI18n } from "@/i18n/locale";
import { getListing } from "@/lib/market/api";
import type { MarketListing } from "@/lib/market/types";

export default function FavoritesPage() {
  const { t } = useI18n();
  const { ids, ready } = useFavorites();
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const results = await Promise.all(ids.map((id) => getListing(id).catch(() => null)));
      if (!cancelled) {
        setListings(results.filter((item): item is MarketListing => item != null));
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ids, ready]);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("favorites.title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("favorites.subtitle")}</p>

      <div className="mt-6">
        {!ready || loading ? (
          <ListingGridSkeleton count={4} />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<Heart className="size-5" />}
            title={t("favorites.emptyTitle")}
            description={t("favorites.emptyDescription")}
            actionLabel={t("favorites.browse")}
            actionHref="/"
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

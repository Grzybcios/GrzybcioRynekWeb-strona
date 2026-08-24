"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MinecraftItemImage } from "@/components/market/minecraft-item-image";
import { Price, UnitPrice } from "@/components/market/price";
import { useFavorites } from "@/hooks/use-favorites";
import { useFormat } from "@/hooks/use-format";
import { useI18n } from "@/i18n/locale";
import type { MarketListing, ViewMode } from "@/lib/market/types";
import { cn } from "@/lib/utils";
import { PlayerLink } from "@/components/market/player-link";

export function ListingCard({
  listing,
  view = "grid",
}: {
  listing: MarketListing;
  view?: ViewMode;
}) {
  const { isFavorite, toggle } = useFavorites();
  const { t } = useI18n();
  const { formatAmount } = useFormat();
  const favorite = isFavorite(listing.id);
  const expiringSoon = listing.expiresAt - Date.now() < 12 * 60 * 60 * 1000;

  if (view === "list") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="group relative flex items-center gap-3 rounded-2xl border border-border/80 bg-card/80 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-colors hover:border-primary/25 hover:bg-card"
      >
        <MinecraftItemImage
          itemId={listing.item.id}
          texture={listing.item.texture}
          material={listing.item.material}
          nexoId={listing.item.nexoId}
          oraxenId={listing.item.oraxenId}
          displayName={listing.item.displayName}
          size={64}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{listing.item.displayName}</h3>
            {listing.item.custom ? (
              <Badge variant="secondary" className="h-5 text-[10px]">
                {listing.item.source === "nexo" ? "Nexo" : "Oraxen"}
              </Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">×{formatAmount(listing.item.amount)}</p>
          <div className="mt-1 text-xs text-muted-foreground">
            <PlayerLink username={listing.sellerName} />
            <span className="mx-1.5 text-border">·</span>
            <span>#{listing.id}</span>
          </div>
        </div>
        <div className="hidden text-right sm:block">
          <Price value={listing.price} />
          <div>
            <UnitPrice price={listing.price} amount={listing.item.amount} />
          </div>
        </div>
        <Button
          nativeButton={false}
          render={<Link href={`/market/listing/${listing.id}`} />}
          className="shrink-0"
        >
          {t("market.view")}
        </Button>
        <FavoriteButton
          active={favorite}
          addLabel={t("favorites.add")}
          removeLabel={t("favorites.remove")}
          onClick={() => toggle(listing.id)}
          className="absolute top-2 right-2 sm:static"
        />
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative flex flex-col rounded-2xl border border-border/80 bg-card/80 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.12)] transition-colors hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card"
    >
      <FavoriteButton
        active={favorite}
        addLabel={t("favorites.add")}
        removeLabel={t("favorites.remove")}
        onClick={() => toggle(listing.id)}
        className="absolute top-3 right-3 z-10"
      />
      {expiringSoon ? (
        <Badge variant="secondary" className="absolute top-3 left-3 z-10 h-5 text-[10px]">
          {t("market.expiring")}
        </Badge>
      ) : null}
      <div className="flex justify-center py-3">
        <MinecraftItemImage
          itemId={listing.item.id}
          texture={listing.item.texture}
          material={listing.item.material}
          nexoId={listing.item.nexoId}
          oraxenId={listing.item.oraxenId}
          displayName={listing.item.displayName}
          size={88}
        />
      </div>
      <div className="mt-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-sm font-semibold">{listing.item.displayName}</h3>
          {listing.item.custom ? (
            <Badge variant="secondary" className="h-5 shrink-0 text-[10px]">
              {listing.item.source === "nexo" ? "Nexo" : "Oraxen"}
            </Badge>
          ) : null}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">×{formatAmount(listing.item.amount)}</p>
      </div>
      <div className="mt-3">
        <Price value={listing.price} />
        <div>
          <UnitPrice price={listing.price} amount={listing.item.amount} />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <PlayerLink username={listing.sellerName} />
        <span>#{listing.id}</span>
      </div>
      <Button
        nativeButton={false}
        render={<Link href={`/market/listing/${listing.id}`} />}
        className="mt-4 w-full"
        variant="secondary"
      >
        {t("market.viewOffer")}
      </Button>
    </motion.article>
  );
}

function FavoriteButton({
  active,
  onClick,
  className,
  addLabel,
  removeLabel,
}: {
  active: boolean;
  onClick: () => void;
  className?: string;
  addLabel: string;
  removeLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      }}
      aria-label={active ? removeLabel : addLabel}
      className={cn(
        "flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/70 text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground",
        active && "border-primary/30 text-primary",
        className,
      )}
    >
      <Heart className={cn("size-3.5", active && "fill-current")} />
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCategories } from "@/lib/market/api";
import type { MarketCategory } from "@/lib/market/types";
import { MinecraftItemImage } from "@/components/market/minecraft-item-image";
import { ErrorState } from "@/components/states/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/locale";

export default function CategoriesPage() {
  const { t, categoryName, pluralize, errorMessage } = useI18n();
  const [categories, setCategories] = useState<MarketCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCategories()
      .then((data) => {
        setCategories(data);
        setError(null);
      })
      .catch((err) => setError(errorMessage(err, "errors.default")))
      .finally(() => setLoading(false));
  }, [errorMessage]);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("category.title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("category.description")}</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {error ? (
          <div className="col-span-full">
            <ErrorState title={error} onRetry={() => window.location.reload()} />
          </div>
        ) : loading ? (
          Array.from({ length: 12 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))
        ) : (
          categories.map((category) => (
            <Link
              key={category.id}
              href={category.id === "ALL" ? "/" : `/?category=${category.id}`}
              className="flex flex-col items-start gap-3 rounded-2xl border border-border/80 bg-card/80 p-4 transition-colors hover:border-primary/25 hover:bg-card"
            >
              <MinecraftItemImage material={category.iconMaterial} size={40} />
              <div>
                <p className="text-sm font-semibold">{categoryName(category.id, category.label)}</p>
                <p className="text-xs text-muted-foreground">
                  {pluralize(category.count, "category.listingCount")}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

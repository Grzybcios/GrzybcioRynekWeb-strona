"use client";

import { useFormat } from "@/hooks/use-format";
import { useI18n } from "@/i18n/locale";
import type { PriceHistory } from "@/lib/market/types";

export function PriceChart({ history }: { history: PriceHistory }) {
  const { t } = useI18n();
  const { formatPrice } = useFormat();
  const width = 560;
  const height = 160;
  const padding = { top: 16, right: 12, bottom: 24, left: 56 };
  const prices = history.points.map((point) => point.price);

  if (prices.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/70 p-4">
        <h3 className="text-sm font-semibold">{t("listing.priceHistory")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{t("listing.noPriceHistory")}</p>
      </div>
    );
  }

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = Math.max(max - min, 1);

  const coords = history.points.map((point, index) => {
    const x =
      padding.left +
      (index / Math.max(history.points.length - 1, 1)) * (width - padding.left - padding.right);
    const y =
      padding.top + (1 - (point.price - min) / range) * (height - padding.top - padding.bottom);
    return { x, y };
  });

  const line = coords.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
  const area = `${line} L${coords[coords.length - 1]?.x ?? 0} ${height - padding.bottom} L${coords[0]?.x ?? 0} ${height - padding.bottom} Z`;

  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/70 p-4">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{t("listing.priceHistory")}</h3>
          <p className="text-xs text-muted-foreground">{t("listing.priceHistoryHint")}</p>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full">
        <path d={area} fill="oklch(0.68 0.11 148 / 12%)" />
        <path d={line} fill="none" stroke="oklch(0.68 0.11 148)" strokeWidth="2" />
        {coords.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r="2.5" fill="oklch(0.68 0.11 148)" />
        ))}
        <text x="8" y="20" className="fill-muted-foreground text-[10px]">
          {formatPrice(max)}
        </text>
        <text x="8" y={height - 28} className="fill-muted-foreground text-[10px]">
          {formatPrice(min)}
        </text>
        <text x={padding.left} y={height - 6} className="fill-muted-foreground text-[10px]">
          {t("listing.days")}
        </text>
      </svg>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <Metric label={t("listing.current")} value={formatPrice(history.current)} />
        <Metric label={t("listing.average")} value={formatPrice(history.average)} />
        <Metric label={t("listing.lowest")} value={formatPrice(history.min)} />
        <Metric label={t("listing.highest")} value={formatPrice(history.max)} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/40 px-3 py-2">
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium text-foreground">{value}</p>
    </div>
  );
}

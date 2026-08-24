"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ITEM_TYPE_VALUES } from "@/lib/market/constants";
import { useI18n } from "@/i18n/locale";
import type { ItemSource } from "@/lib/market/types";

export interface MarketFilterValues {
  minPrice: string;
  maxPrice: string;
  seller: string;
  itemType: "all" | ItemSource | "custom";
  customOnly: boolean;
  activeOnly: boolean;
}

export function MarketFilters({
  values,
  sellers,
  onChange,
}: {
  values: MarketFilterValues;
  sellers: string[];
  onChange: (patch: Partial<MarketFilterValues>) => void;
}) {
  const { t } = useI18n();
  const typeItems = ITEM_TYPE_VALUES.map((value) => ({
    value,
    label: t(`itemType.${value}`),
  }));
  const sellerItems = [
    { value: "all", label: t("market.allSellers") },
    ...sellers.map((name) => ({ value: name, label: name })),
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {t("market.price")}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="min-price" className="text-xs text-muted-foreground">
              {t("market.min")}
            </Label>
            <Input
              id="min-price"
              inputMode="numeric"
              placeholder="$"
              value={values.minPrice}
              onChange={(event) => onChange({ minPrice: event.target.value.replace(/[^\d]/g, "") })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="max-price" className="text-xs text-muted-foreground">
              {t("market.max")}
            </Label>
            <Input
              id="max-price"
              inputMode="numeric"
              placeholder="$"
              value={values.maxPrice}
              onChange={(event) => onChange({ maxPrice: event.target.value.replace(/[^\d]/g, "") })}
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs tracking-wide text-muted-foreground uppercase">
          {t("market.seller")}
        </Label>
        <Select
          value={values.seller || "all"}
          onValueChange={(value) => onChange({ seller: value === "all" ? "" : String(value) })}
          items={sellerItems}
        >
          <SelectTrigger className="w-full rounded-xl">
            <SelectValue placeholder={t("market.allSellers")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("market.allSellers")}</SelectItem>
            {sellers.map((seller) => (
              <SelectItem key={seller} value={seller}>
                {seller}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs tracking-wide text-muted-foreground uppercase">
          {t("market.itemType")}
        </Label>
        <Select
          value={values.itemType}
          onValueChange={(value) => onChange({ itemType: value as MarketFilterValues["itemType"] })}
          items={typeItems}
        >
          <SelectTrigger className="w-full rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {typeItems.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={values.customOnly}
          onCheckedChange={(checked) => onChange({ customOnly: checked === true })}
        />
        {t("market.customOnly")}
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={values.activeOnly}
          onCheckedChange={(checked) => onChange({ activeOnly: checked === true })}
        />
        {t("market.activeOnly")}
      </label>
    </div>
  );
}

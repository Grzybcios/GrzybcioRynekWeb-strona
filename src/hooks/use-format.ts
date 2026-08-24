"use client";

import { useMemo } from "react";
import { useI18n } from "@/i18n/locale";
import {
  formatAmount,
  formatCompactPrice,
  formatDate,
  formatPrice,
  formatRelative,
  formatUnitPrice,
} from "@/lib/format";

export function useFormat() {
  const { locale } = useI18n();

  return useMemo(
    () => ({
      locale,
      formatPrice: (value: number) => formatPrice(value, locale),
      formatCompactPrice: (value: number) => formatCompactPrice(value, locale),
      formatAmount: (value: number) => formatAmount(value, locale),
      formatDate: (timestamp: number) => formatDate(timestamp, locale),
      formatRelative: (timestamp: number) => formatRelative(timestamp, locale),
      formatUnitPrice: (price: number, amount: number) => formatUnitPrice(price, amount, locale),
    }),
    [locale],
  );
}

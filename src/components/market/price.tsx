"use client";

import { cn } from "@/lib/utils";
import { useFormat } from "@/hooks/use-format";

export function Price({
  value,
  className,
  size = "md",
}: {
  value: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const { formatPrice } = useFormat();

  return (
    <span
      className={cn(
        "font-semibold tracking-tight text-foreground",
        size === "sm" && "text-sm",
        size === "md" && "text-base",
        size === "lg" && "text-2xl",
        className,
      )}
    >
      {formatPrice(value)}
    </span>
  );
}

export function UnitPrice({
  price,
  amount,
  className,
}: {
  price: number;
  amount: number;
  className?: string;
}) {
  const { formatUnitPrice } = useFormat();

  return (
    <span className={cn("text-xs text-muted-foreground", className)}>
      {formatUnitPrice(price, amount)}
    </span>
  );
}

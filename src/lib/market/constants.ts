import type { SortMode } from "./types";

export const PAGE_SIZE = 12;

export const SORT_VALUES: SortMode[] = [
  "CHEAPEST",
  "EXPENSIVE",
  "NEWEST",
  "OLDEST",
  "MOST_AMOUNT",
  "LEAST_AMOUNT",
];

export const ITEM_TYPE_VALUES = ["all", "vanilla", "nexo", "oraxen", "custom"] as const;

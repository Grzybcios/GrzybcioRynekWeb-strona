export type MarketCategoryId =
  | "ALL"
  | "TOOLS"
  | "WEAPONS"
  | "ARMOR"
  | "BLOCKS"
  | "FOOD"
  | "FARMING"
  | "REDSTONE"
  | "DECORATIONS"
  | "POTIONS"
  | "ENCHANTED_BOOKS"
  | "OTHER";

export type SortMode =
  | "CHEAPEST"
  | "EXPENSIVE"
  | "NEWEST"
  | "OLDEST"
  | "MOST_AMOUNT"
  | "LEAST_AMOUNT";

export type ItemSource = "vanilla" | "nexo" | "oraxen";

export type ViewMode = "grid" | "list";

export interface MarketEnchantment {
  id: string;
  name: string;
  level: number;
}

export interface ItemDurability {
  current: number;
  max: number;
}

export interface MarketItem {
  id: string;
  displayName: string;
  material: string;
  amount: number;
  texture?: string;
  nexoId?: string | null;
  oraxenId?: string | null;
  custom: boolean;
  source: ItemSource;
  lore?: string[];
  enchantments?: MarketEnchantment[];
  durability?: ItemDurability;
  extra?: Record<string, string | number | boolean>;
}

export interface MarketPlayer {
  uuid: string;
  username: string;
  rating: number;
  ratingCount: number;
  soldCount: number;
  activeListings: number;
  totalSales: number;
}

export interface MarketListing {
  id: number;
  sellerUuid: string;
  sellerName: string;
  item: MarketItem;
  category: Exclude<MarketCategoryId, "ALL">;
  price: number;
  unitPrice: number;
  createdAt: number;
  expiresAt: number;
  active: boolean;
}

export interface MarketCategory {
  id: MarketCategoryId;
  label: string;
  iconMaterial: string;
  count: number;
}

export interface MarketStats {
  activeListings: number;
  totalTransactions: number;
  volume: number;
  averageTransaction: number;
  itemsSold: number;
}

export interface PriceHistoryPoint {
  timestamp: number;
  price: number;
}

export interface PriceHistory {
  itemId: string;
  displayName: string;
  current: number;
  average: number;
  min: number;
  max: number;
  points: PriceHistoryPoint[];
}

export interface MarketTransaction {
  id: string;
  listingId: number;
  buyerName: string;
  sellerName: string;
  item: MarketItem;
  amount: number;
  price: number;
  timestamp: number;
  category?: Exclude<MarketCategoryId, "ALL">;
}

export interface ListingQuery {
  search?: string;
  category?: MarketCategoryId;
  sort?: SortMode;
  minPrice?: number;
  maxPrice?: number;
  seller?: string;
  itemType?: "all" | ItemSource | "custom";
  customOnly?: boolean;
  activeOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PopularItem {
  rank: number;
  itemId: string;
  displayName: string;
  material: string;
  texture?: string;
  soldAmount: number;
  volume: number;
}

export interface TopSeller {
  rank: number;
  username: string;
  uuid: string;
  soldCount: number;
  volume: number;
  rating: number;
}

export class MarketApiError extends Error {
  code?: string;

  constructor(message = "Could not load market data.", code?: string) {
    super(message);
    this.name = "MarketApiError";
    this.code = code;
  }
}

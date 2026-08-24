import { MarketApiClient } from "./client";
import { getBrowserApiBase } from "./config";
import type {
  ListingQuery,
  MarketCategory,
  MarketCategoryId,
  MarketListing,
  MarketPlayer,
  MarketStats,
  MarketTransaction,
  Paginated,
  PopularItem,
  PriceHistory,
  TopSeller,
} from "./types";
import { MarketApiError } from "./types";

export { MarketApiClient } from "./client";
export { MarketApiError };

const client = new MarketApiClient({
  baseUrl: getBrowserApiBase(),
});

export function getActiveMarketClient(): MarketApiClient {
  return client;
}

export async function getListings(query: ListingQuery = {}): Promise<Paginated<MarketListing>> {
  return client.getListings(query);
}

export async function getListing(id: number): Promise<MarketListing> {
  return client.getListing(id);
}

export async function getCategories(): Promise<MarketCategory[]> {
  return client.getCategories();
}

export async function getMarketStats(): Promise<MarketStats> {
  const stats = await client.getStats();
  return {
    activeListings: stats.activeListings,
    totalTransactions: stats.totalTransactions,
    volume: stats.volume,
    averageTransaction: stats.averageTransaction,
    itemsSold: stats.itemsSold,
  };
}

export async function getPlayerProfile(username: string): Promise<MarketPlayer> {
  return client.getPlayer(username);
}

export async function getPlayerListings(username: string): Promise<MarketListing[]> {
  const result = await client.getPlayerListings(username, { page: 1, pageSize: 48 });
  return result.items;
}

export async function getPriceHistory(itemId: string): Promise<PriceHistory> {
  return client.getPriceHistory(itemId);
}

export async function getTransactions(
  query: {
    search?: string;
    category?: MarketCategoryId;
    minPrice?: number;
    maxPrice?: number;
  } = {},
): Promise<MarketTransaction[]> {
  const result = await client.getHistory({
    search: query.search,
    category: query.category && query.category !== "ALL" ? query.category : undefined,
    page: 1,
    pageSize: 100,
  });
  return result.items.filter((transaction) => {
    if (query.minPrice != null && transaction.price < query.minPrice) return false;
    if (query.maxPrice != null && transaction.price > query.maxPrice) return false;
    if (query.category && query.category !== "ALL" && transaction.category && transaction.category !== query.category) {
      return false;
    }
    return true;
  });
}

export async function getPopularItems(): Promise<PopularItem[]> {
  const stats = await client.getStats();
  return stats.popularItems ?? [];
}

export async function getTopSellerRanks(): Promise<TopSeller[]> {
  const stats = await client.getStats();
  return stats.topSellers ?? [];
}

export async function getMostExpensiveTransactions(limit = 6): Promise<MarketTransaction[]> {
  const stats = await client.getStats();
  return (stats.mostExpensive ?? []).slice(0, limit);
}

export async function getSellers(): Promise<string[]> {
  return client.getSellers();
}

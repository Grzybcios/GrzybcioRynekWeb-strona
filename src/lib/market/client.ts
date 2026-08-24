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
  PriceHistoryPoint,
  TopSeller,
} from "./types";
import { MarketApiError } from "./types";

export type MarketEventType =
  | "LISTING_CREATED"
  | "LISTING_REMOVED"
  | "LISTING_SOLD"
  | "LISTING_EXPIRED"
  | "CONNECTED";

export interface MarketStreamEvent {
  event: MarketEventType;
  listingId?: number;
}

export interface MarketApiClientOptions {
  baseUrl: string;
  apiKey?: string;
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    status?: number;
  };
}

interface ListingPayload {
  id: number;
  item: MarketListing["item"];
  price: number;
  unitPrice: number;
  seller?: { uuid: string; name: string };
  createdAt?: string;
  createdAtMillis?: number;
  expiresAt?: string;
  expiresAtMillis?: number;
  category: Exclude<MarketCategoryId, "ALL">;
  active?: boolean;
}

interface PaginatedPayload<T> {
  items: T[];
  meta?: { page: number; limit: number; total: number; totalPages: number };
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
}

interface StatsPayload extends MarketStats {
  popularItems?: PopularItem[];
  topSellers?: TopSeller[];
  mostExpensive?: MarketTransaction[];
}

interface CategoryPayload {
  id: MarketCategoryId;
  name?: string;
  label?: string;
  icon?: string;
  iconMaterial?: string;
  count: number;
}

interface PlayerPayload {
  uuid: string;
  name?: string;
  username?: string;
  rating: number;
  ratingCount: number;
  soldCount: number;
  activeListings: number;
  totalSales: number;
}

interface PriceHistoryPayload {
  item?: string;
  itemId?: string;
  displayName?: string;
  period?: string;
  current?: number;
  average?: number;
  min?: number;
  max?: number;
  points: Array<{
    timestamp?: string;
    timestampMillis?: number;
    averagePrice?: number;
    price?: number;
  }>;
}

export class MarketApiClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(options: MarketApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.apiKey = options.apiKey?.trim() ?? "";
  }

  async getListings(query: ListingQuery = {}): Promise<Paginated<MarketListing>> {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.category) params.set("category", query.category);
    if (query.sort) params.set("sort", query.sort);
    if (query.minPrice != null) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice != null) params.set("maxPrice", String(query.maxPrice));
    if (query.seller) params.set("seller", query.seller);
    if (query.itemType && query.itemType !== "all") params.set("itemType", query.itemType);
    if (query.customOnly) params.set("itemType", "custom");
    params.set("page", String(query.page ?? 1));
    params.set("limit", String(query.pageSize ?? 12));
    const payload = await this.get<PaginatedPayload<ListingPayload>>(`/api/v1/listings?${params}`);
    const items = payload.items.map(mapListing);
    const total = payload.meta?.total ?? payload.total ?? items.length;
    const page = payload.meta?.page ?? payload.page ?? query.page ?? 1;
    const pageSize = payload.meta?.limit ?? payload.pageSize ?? query.pageSize ?? 12;
    const totalPages = payload.meta?.totalPages ?? payload.totalPages ?? Math.max(1, Math.ceil(total / pageSize));
    return { items, total, page, pageSize, totalPages };
  }

  async getListing(id: number): Promise<MarketListing> {
    return mapListing(await this.get<ListingPayload>(`/api/v1/listings/${id}`));
  }

  async getCategories(): Promise<MarketCategory[]> {
    const payload = await this.get<CategoryPayload[]>("/api/v1/categories");
    return payload.map((category) => ({
      id: category.id,
      label: category.label ?? category.name ?? category.id,
      iconMaterial: category.iconMaterial ?? category.icon ?? "CHEST",
      count: category.count,
    }));
  }

  async getStats(): Promise<StatsPayload> {
    return this.get<StatsPayload>("/api/v1/stats");
  }

  async getHistory(query: {
    search?: string;
    item?: string;
    category?: string;
    page?: number;
    pageSize?: number;
  } = {}): Promise<Paginated<MarketTransaction>> {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.item) params.set("item", query.item);
    params.set("page", String(query.page ?? 1));
    params.set("limit", String(query.pageSize ?? 25));
    if (query.category && query.category !== "ALL") params.set("category", query.category);
    const payload = await this.get<PaginatedPayload<MarketTransaction & { category?: string }>>(
      `/api/v1/history?${params}`,
    );
    const items = payload.items ?? [];
    const total = payload.meta?.total ?? payload.total ?? items.length;
    const page = payload.meta?.page ?? payload.page ?? 1;
    const pageSize = payload.meta?.limit ?? payload.pageSize ?? 25;
    return {
      items,
      total,
      page,
      pageSize,
      totalPages: payload.meta?.totalPages ?? payload.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async getPlayer(id: string): Promise<MarketPlayer> {
    const payload = await this.get<PlayerPayload>(`/api/v1/players/${encodeURIComponent(id)}`);
    return {
      uuid: payload.uuid,
      username: payload.username ?? payload.name ?? id,
      rating: payload.rating,
      ratingCount: payload.ratingCount,
      soldCount: payload.soldCount,
      activeListings: payload.activeListings,
      totalSales: payload.totalSales,
    };
  }

  async getPlayerListings(
    id: string,
    query: { page?: number; pageSize?: number } = {},
  ): Promise<Paginated<MarketListing>> {
    const params = new URLSearchParams();
    params.set("page", String(query.page ?? 1));
    params.set("limit", String(query.pageSize ?? 24));
    const payload = await this.get<PaginatedPayload<ListingPayload>>(
      `/api/v1/players/${encodeURIComponent(id)}/listings?${params}`,
    );
    const items = (payload.items ?? []).map(mapListing);
    const total = payload.meta?.total ?? payload.total ?? items.length;
    const pageSize = payload.meta?.limit ?? payload.pageSize ?? 24;
    return {
      items,
      total,
      page: payload.meta?.page ?? payload.page ?? 1,
      pageSize,
      totalPages: payload.meta?.totalPages ?? payload.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async getPriceHistory(item: string, period = "30d"): Promise<PriceHistory> {
    const payload = await this.get<PriceHistoryPayload>(
      `/api/v1/price-history/${encodeURIComponent(item)}?period=${encodeURIComponent(period)}`,
    );
    const points: PriceHistoryPoint[] = (payload.points ?? []).map((point) => ({
      timestamp: point.timestampMillis ?? Date.parse(point.timestamp ?? "") ?? 0,
      price: point.price ?? point.averagePrice ?? 0,
    }));
    return {
      itemId: payload.itemId ?? payload.item ?? item,
      displayName: payload.displayName ?? payload.item ?? item,
      current: payload.current ?? points.at(-1)?.price ?? 0,
      average: payload.average ?? 0,
      min: payload.min ?? 0,
      max: payload.max ?? 0,
      points,
    };
  }

  async getSellers(): Promise<string[]> {
    return this.get<string[]>("/api/v1/sellers");
  }

  async getHealth(): Promise<{ status: string }> {
    return this.get<{ status: string }>("/api/v1/health");
  }

  eventsUrl(): string {
    const path = "/api/v1/events";
    if (!this.baseUrl) return path;
    const url = new URL(path, `${this.baseUrl}/`);
    if (this.apiKey) url.searchParams.set("api_key", this.apiKey);
    return url.toString();
  }

  private async get<T>(path: string): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (this.apiKey) headers["X-API-Key"] = this.apiKey;
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        headers,
        cache: "no-store",
      });
    } catch {
      throw new MarketApiError("Could not connect to the market API.", "CONNECT");
    }
    const body = (await response.json().catch(() => null)) as (T & ApiErrorBody) | null;
    if (!response.ok) {
      const message = body?.error?.message ?? `API returned ${response.status}.`;
      throw new MarketApiError(message, body?.error?.code);
    }
    if (!body) {
      throw new MarketApiError("Empty API response.", "EMPTY");
    }
    return body;
  }
}

function mapListing(payload: ListingPayload): MarketListing {
  return {
    id: payload.id,
    sellerUuid: payload.seller?.uuid ?? "",
    sellerName: payload.seller?.name ?? "Unknown",
    item: payload.item,
    category: payload.category,
    price: payload.price,
    unitPrice: payload.unitPrice,
    createdAt: payload.createdAtMillis ?? Date.parse(payload.createdAt ?? "") ?? 0,
    expiresAt: payload.expiresAtMillis ?? Date.parse(payload.expiresAt ?? "") ?? 0,
    active: payload.active ?? true,
  };
}

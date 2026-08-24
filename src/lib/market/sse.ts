import type { MarketApiClient } from "./client";
import type { MarketStreamEvent } from "./client";

export interface MarketEventSubscription {
  close(): void;
}

export function subscribeMarketEvents(
  client: MarketApiClient,
  onEvent: (event: MarketStreamEvent) => void,
): MarketEventSubscription {
  let closed = false;
  let source: EventSource | null = null;
  let retry = 1000;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const connect = () => {
    if (closed || typeof EventSource === "undefined") return;
    source = new EventSource(client.eventsUrl());
    const handle = (type: MarketStreamEvent["event"]) => (message: MessageEvent<string>) => {
      retry = 1000;
      let listingId: number | undefined;
      try {
        const parsed = JSON.parse(message.data) as { listingId?: number };
        listingId = parsed.listingId;
      } catch {
        listingId = undefined;
      }
      onEvent({ event: type, listingId });
    };
    source.addEventListener("LISTING_CREATED", handle("LISTING_CREATED"));
    source.addEventListener("LISTING_REMOVED", handle("LISTING_REMOVED"));
    source.addEventListener("LISTING_SOLD", handle("LISTING_SOLD"));
    source.addEventListener("LISTING_EXPIRED", handle("LISTING_EXPIRED"));
    source.onerror = () => {
      source?.close();
      source = null;
      if (closed) return;
      timer = setTimeout(connect, retry);
      retry = Math.min(retry * 2, 15_000);
    };
  };

  connect();

  return {
    close() {
      closed = true;
      if (timer) clearTimeout(timer);
      source?.close();
    },
  };
}

"use client";

import { useEffect } from "react";
import { getActiveMarketClient } from "@/lib/market/api";
import { getMarketRefreshIntervalMs, isMarketSseEnabled } from "@/lib/market/config";
import { subscribeMarketEvents } from "@/lib/market/sse";
import type { MarketStreamEvent } from "@/lib/market/client";

export function useMarketEvents(onEvent: (event: MarketStreamEvent) => void) {
  useEffect(() => {
    if (isMarketSseEnabled()) {
      const subscription = subscribeMarketEvents(getActiveMarketClient(), onEvent);
      return () => subscription.close();
    }

    const timer = window.setInterval(() => {
      onEvent({ event: "LISTING_CREATED" });
    }, getMarketRefreshIntervalMs());
    return () => window.clearInterval(timer);
  }, [onEvent]);
}

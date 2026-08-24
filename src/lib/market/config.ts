function readEnv(name: string, fallback = ""): string {
  if (typeof process === "undefined" || !process.env) return fallback;
  return process.env[name] ?? fallback;
}

export function getUpstreamApiUrl(): string {
  return readEnv("MARKET_API_URL", "http://127.0.0.1:8765").replace(/\/+$/, "");
}

export function getUpstreamApiKey(): string {
  return readEnv("MARKET_API_KEY", "").trim();
}

export function getBrowserApiBase(): string {
  return "";
}

export function isMarketSseEnabled(): boolean {
  const value = readEnv("NEXT_PUBLIC_MARKET_SSE", "true").trim().toLowerCase();
  return value !== "0" && value !== "false" && value !== "off";
}

export function getMarketRefreshIntervalMs(): number {
  const raw = Number(readEnv("NEXT_PUBLIC_MARKET_POLL_MS", "15000"));
  if (!Number.isFinite(raw) || raw < 5000) return 15_000;
  return Math.min(raw, 120_000);
}

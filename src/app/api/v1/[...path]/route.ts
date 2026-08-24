import { getUpstreamApiKey, getUpstreamApiUrl } from "@/lib/market/config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const ALLOWED_PREFIXES = [
  "health",
  "server",
  "listings",
  "categories",
  "stats",
  "history",
  "price-history",
  "players",
  "sellers",
  "events",
];

function isAllowed(path: string[]): boolean {
  const head = path[0] ?? "";
  return ALLOWED_PREFIXES.includes(head);
}

function jsonError(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message, status } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

async function proxy(request: Request, path: string[]) {
  if (!isAllowed(path)) {
    return jsonError(404, "NOT_FOUND", "Unknown market API endpoint.");
  }

  const upstreamBase = getUpstreamApiUrl();
  if (!upstreamBase) {
    return jsonError(503, "API_NOT_CONFIGURED", "MARKET_API_URL is missing. Set the GrzybcioRynekWeb address.");
  }

  const search = new URL(request.url).search;
  const target = `${upstreamBase}/api/v1/${path.map(encodeURIComponent).join("/")}${search}`;
  const headers: HeadersInit = {
    Accept: request.headers.get("accept") ?? "application/json",
  };
  const apiKey = getUpstreamApiKey();
  if (apiKey) headers["X-API-Key"] = apiKey;

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: request.signal,
    });
  } catch {
    return jsonError(
      502,
      "UPSTREAM_UNAVAILABLE",
      "Could not reach the market API. Check MARKET_API_URL and whether GrzybcioRynekWeb is running.",
    );
  }

  const contentType = upstream.headers.get("content-type") ?? "application/json";
  const isSse = path[0] === "events" || contentType.includes("text/event-stream");
  const responseHeaders = new Headers();
  responseHeaders.set("Content-Type", contentType);
  responseHeaders.set("Cache-Control", "no-store");
  if (isSse) {
    responseHeaders.set("Cache-Control", "no-cache, no-transform");
    responseHeaders.set("Connection", "keep-alive");
    responseHeaders.set("X-Accel-Buffering", "no");
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxy(request, path ?? []);
}

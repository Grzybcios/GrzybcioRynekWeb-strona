# GrzybcioRynek Web

Self-hosted public listing browser for the GrzybcioRynek Minecraft plugin. Source: [Grzybcios/GrzybcioRynekWeb-strona](https://github.com/Grzybcios/GrzybcioRynekWeb-strona).

The website is a preview only. Players still buy and sell in-game.

```text
Players (browser)
  → this site (your VPS / Docker / Node)
    → GrzybcioRynekWeb (REST on the Minecraft server)
      → GrzybcioRynek
```

**Requirements:** [Node.js](https://nodejs.org/) 20+ or Docker, plus **GrzybcioRynek 1.0.3+** and **GrzybcioRynekWeb**.

The UI is English by default. Visitors can switch to Polish in the header.

## Self-host with Node

1. Run Paper with GrzybcioRynek and GrzybcioRynekWeb.
2. Copy env and set the plugin address:

```bash
cp .env.example .env.local
```

On the same machine as Minecraft, `MARKET_API_URL=http://127.0.0.1:8765` is enough. If the plugin has auth enabled, set `MARKET_API_KEY` from `plugins/GrzybcioRynekWeb/config.yml`.

3. Install, build, and start:

```bash
npm install
npm run build
npm start
```

The site listens on `0.0.0.0:3000` so other devices on the network can open it. Put nginx, Caddy, or Cloudflare Tunnel in front if you want HTTPS and a domain.

| Command | Purpose |
|---------|---------|
| `npm run dev` | development |
| `npm run build` | production build |
| `npm start` | production server (after `build`) |

The browser calls this site's `/api/v1/...` routes. The Next.js proxy adds the API key. Never put the key in `NEXT_PUBLIC_*`.

## Self-host with Docker

```bash
cp .env.example .env
# edit MARKET_API_URL and MARKET_API_KEY
docker compose up -d --build
```

From a container, `127.0.0.1` is the container itself, not the Minecraft host. Use:

- `http://host.docker.internal:8765` when the plugin runs on the Docker host
- `http://IP_OF_MINECRAFT_SERVER:8765` when it runs on another machine

Open [http://localhost:3000](http://localhost:3000). The container health check is `GET /api/health`.

## Plugin

In `plugins/GrzybcioRynekWeb/config.yml`:

- turn auth on and change `CHANGE_ME`
- CORS is not required while the site uses its own proxy

If Minecraft and the website run on different machines, expose GrzybcioRynekWeb with a reverse proxy or [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/):

```bash
cloudflared tunnel --url http://127.0.0.1:8765
```

Then set `MARKET_API_URL` to that HTTPS origin. Check `/api/v1/health` on the plugin first.

## Environment

| Variable | Where | Description |
| --- | --- | --- |
| `MARKET_API_URL` | Next.js server | GrzybcioRynekWeb origin, no trailing `/` |
| `MARKET_API_KEY` | Next.js server | Read key; never expose it to the browser |
| `NEXT_PUBLIC_MARKET_SSE` | browser | `true` = live SSE (best when self-hosting) |
| `NEXT_PUBLIC_MARKET_POLL_MS` | browser | Refresh interval when SSE is off |
| `NEXT_PUBLIC_SITE_NAME` | browser | Header and tab title |
| `NEXT_PUBLIC_SITE_TAGLINE` | browser | Optional override for both languages |
| `NEXT_PUBLIC_DOCS_URL` | browser | Footer link |
| `NEXT_PUBLIC_DISCORD_URL` | browser | Footer link |
| `NEXT_PUBLIC_GITHUB_URL` | browser | Footer link |

Leave `NEXT_PUBLIC_SITE_TAGLINE` empty to use the built-in English / Polish taglines.

## Pages

- `/` — market
- `/categories` — categories
- `/stats` — statistics
- `/history` — trade history
- `/favorites` — favorite listings (saved in the browser)
- `/market/listing/[id]` — listing details
- `/market/player/[nick]` — player profile

The name in the menu is only a label on that device. It does not log the player into Minecraft.

## Optional: Vercel

You can still deploy this Next.js app on Vercel. Set the same env vars there. On the free Hobby plan set `NEXT_PUBLIC_MARKET_SSE=false` because serverless functions time out. The site then polls every 15 seconds. Vercel cannot reach `127.0.0.1` on your PC — the plugin must be on a public URL.

## License

Apache License 2.0, same as the GrzybcioRynek plugin.

GrzybcioRynek is not affiliated with Mojang Studios.

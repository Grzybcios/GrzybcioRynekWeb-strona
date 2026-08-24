function readEnv(name: string, fallback = ""): string {
  if (typeof process === "undefined" || !process.env) return fallback;
  return (process.env[name] ?? fallback).trim();
}

export function getSiteName(): string {
  return readEnv("NEXT_PUBLIC_SITE_NAME", "GrzybcioRynek");
}

export function getSiteTagline(): string {
  return readEnv("NEXT_PUBLIC_SITE_TAGLINE", "Browse market listings on your Minecraft server");
}

export function getCustomTagline(): string {
  return readEnv("NEXT_PUBLIC_SITE_TAGLINE");
}

export type CommunityLinkKey = "docs" | "discord" | "github";

export interface SiteLink {
  href: string;
  key: CommunityLinkKey;
}

export function getCommunityLinks(): SiteLink[] {
  const links: SiteLink[] = [];
  const docs = readEnv("NEXT_PUBLIC_DOCS_URL");
  const discord = readEnv("NEXT_PUBLIC_DISCORD_URL");
  const github = readEnv("NEXT_PUBLIC_GITHUB_URL");
  if (docs) links.push({ href: docs, key: "docs" });
  if (discord) links.push({ href: discord, key: "discord" });
  if (github) links.push({ href: github, key: "github" });
  return links;
}

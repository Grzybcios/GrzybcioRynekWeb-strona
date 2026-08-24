"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { getVanillaTextureCandidates, ITEM_ACCENTS } from "@/lib/market/textures";

export interface MinecraftItemImageProps {
  itemId?: string;
  texture?: string;
  material?: string;
  nexoId?: string | null;
  oraxenId?: string | null;
  displayName?: string;
  size?: number;
  className?: string;
}

function fallbackLabel(props: MinecraftItemImageProps): string {
  if (props.nexoId) return "NX";
  if (props.oraxenId) return "OX";
  const source = props.displayName || props.material || props.itemId || "?";
  return source
    .replace(/[_-]+/g, " ")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

export function MinecraftItemImage({
  itemId,
  texture,
  material,
  nexoId,
  oraxenId,
  displayName,
  size = 64,
  className,
}: MinecraftItemImageProps) {
  const candidates = useMemo(
    () => getVanillaTextureCandidates(material, itemId, texture),
    [material, itemId, texture],
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [material, itemId, texture]);

  const remote = candidates[index];
  const skipTimer = useRef<number | null>(null);
  const accent =
    (material && ITEM_ACCENTS[material.toUpperCase()]) ||
    (nexoId ? "#8e6cff" : oraxenId ? "#4aa3ff" : "#6fbf7a");

  useEffect(() => {
    if (!remote) return;
    skipTimer.current = window.setTimeout(() => {
      setIndex((current) => current + 1);
    }, 2500);
    return () => {
      if (skipTimer.current != null) window.clearTimeout(skipTimer.current);
    };
  }, [remote]);

  return (
    <div
      className={cn(
        "item-slot relative flex items-center justify-center overflow-hidden rounded-xl border border-white/5",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {remote ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={remote}
          src={remote}
          alt=""
          width={Math.round(size * 0.72)}
          height={Math.round(size * 0.72)}
          className="pixelated drop-shadow-sm"
          onLoad={() => {
            if (skipTimer.current != null) window.clearTimeout(skipTimer.current);
          }}
          onError={() => setIndex((current) => current + 1)}
        />
      ) : (
        <div
          className="flex size-[72%] items-center justify-center rounded-md"
          style={{
            background: `linear-gradient(160deg, ${accent}33, ${accent}10)`,
            boxShadow: `inset 0 0 0 1px ${accent}40`,
          }}
        >
          <span className="text-[11px] font-semibold tracking-wide" style={{ color: accent }}>
            {fallbackLabel({ itemId, material, nexoId, oraxenId, displayName })}
          </span>
        </div>
      )}
    </div>
  );
}

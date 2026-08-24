"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "grzybciorynek.favorites";
const listeners = new Set<() => void>();

function readIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

let cached: number[] = [];
let cachedRaw = "";

function getSnapshot(): number[] {
  const raw = localStorage.getItem(STORAGE_KEY) ?? "";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = readIds();
  }
  return cached;
}

function getServerSnapshot(): number[] {
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  return children;
}

export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: number) => {
    const current = readIds();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    cachedRaw = JSON.stringify(next);
    cached = next;
    emit();
  }, []);

  return {
    ids,
    ready: true,
    isFavorite: (id: number) => ids.includes(id),
    toggle,
  };
}

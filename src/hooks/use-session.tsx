"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "grzybciorynek.session";
const listeners = new Set<() => void>();

export interface SessionUser {
  username: string;
}

function readUser(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

let cached: SessionUser | null = null;
let cachedRaw = "__init__";

function getSnapshot(): SessionUser | null {
  const raw = localStorage.getItem(STORAGE_KEY) ?? "";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = readUser();
  }
  return cached;
}

function getServerSnapshot(): SessionUser | null {
  return null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  return children;
}

export function useSession() {
  const user = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const login = useCallback((username: string) => {
    const next = { username: username.trim() || "Guest" };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    cachedRaw = JSON.stringify(next);
    cached = next;
    emit();
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    cachedRaw = "";
    cached = null;
    emit();
  }, []);

  return { user, ready: true, login, logout };
}

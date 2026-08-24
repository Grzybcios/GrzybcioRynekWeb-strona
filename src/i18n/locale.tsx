"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  categoryLabel,
  interpolate,
  isLocale,
  plural,
  translate,
  type Locale,
} from "@/i18n";
import { MarketApiError } from "@/lib/market/types";

const listeners = new Set<() => void>();

let currentLocale: Locale = DEFAULT_LOCALE;

function emit() {
  listeners.forEach((listener) => listener());
}

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* ignore */
  }
  return DEFAULT_LOCALE;
}

function getSnapshot(): Locale {
  return currentLocale;
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function persist(locale: Locale) {
  currentLocale = locale;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    document.cookie = `${LOCALE_STORAGE_KEY}=${locale};path=/;max-age=31536000;samesite=lax`;
    document.documentElement.lang = locale;
  } catch {
    /* ignore */
  }
  emit();
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  pluralize: (count: number, prefix: string, vars?: Record<string, string | number>) => string;
  categoryName: (id: string, fallback?: string) => string;
  errorMessage: (error: unknown, fallbackKey?: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const stored = readStoredLocale();
    if (stored !== currentLocale) persist(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    persist(next);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  );

  const pluralize = useCallback(
    (count: number, prefix: string, vars?: Record<string, string | number>) => {
      const forms = {
        one: translate(locale, `${prefix}One`, { count, ...vars }),
        few: translate(locale, `${prefix}Few`, { count, ...vars }),
        other: translate(locale, `${prefix}Other`, { count, ...vars }),
      };
      return interpolate(plural(locale, count, forms), { count, ...vars });
    },
    [locale],
  );

  const categoryName = useCallback(
    (id: string, fallback?: string) => categoryLabel(locale, id, fallback),
    [locale],
  );

  const errorMessage = useCallback(
    (error: unknown, fallbackKey = "errors.default") => {
      if (error instanceof MarketApiError && error.code) {
        const key = `errors.${error.code}`;
        const mapped = translate(locale, key);
        if (mapped !== key) return mapped;
      }
      if (error instanceof Error && error.message) return error.message;
      return translate(locale, fallbackKey);
    },
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, pluralize, categoryName, errorMessage }),
    [locale, setLocale, t, pluralize, categoryName, errorMessage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within LocaleProvider");
  }
  return context;
}

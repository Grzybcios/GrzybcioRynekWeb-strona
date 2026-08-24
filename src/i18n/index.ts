import { en } from "./en";
import { pl } from "./pl";

export const LOCALES = ["en", "pl"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "grzybciorynek.locale";

export const messages = { en, pl } as const;

export type Messages = typeof en;

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pl";
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

function readPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (typeof current !== "object" || current === null) return undefined;
    return (current as Record<string, unknown>)[part];
  }, source);
}

export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const value = readPath(messages[locale], key) ?? readPath(messages.en, key);
  if (typeof value !== "string") return key;
  return interpolate(value, vars);
}

export function plural(
  locale: Locale,
  count: number,
  forms: { one: string; few?: string; other: string },
): string {
  if (locale === "pl") {
    if (count === 1) return forms.one;
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return forms.few ?? forms.other;
    }
    return forms.other;
  }
  return count === 1 ? forms.one : forms.other;
}

export function categoryLabel(locale: Locale, id: string, fallback?: string): string {
  const value = readPath(messages[locale], `category.${id}`);
  if (typeof value === "string") return value;
  return fallback || id;
}

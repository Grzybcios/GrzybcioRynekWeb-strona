import { DEFAULT_LOCALE, type Locale } from "@/i18n";

function localeTag(locale: Locale): string {
  return locale === "pl" ? "pl-PL" : "en-US";
}

export function formatPrice(value: number, locale: Locale = DEFAULT_LOCALE): string {
  return `$${new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 0 }).format(Math.round(value))}`;
}

export function formatCompactPrice(value: number, locale: Locale = DEFAULT_LOCALE): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `$${millions.toLocaleString(localeTag(locale), { maximumFractionDigits: 1 })}M`;
  }
  return `$${new Intl.NumberFormat(localeTag(locale), {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(value)}`;
}

export function formatAmount(value: number, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 0 }).format(value);
}

export function formatDate(timestamp: number, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function formatRelative(timestamp: number, locale: Locale = DEFAULT_LOCALE, now = Date.now()): string {
  const diff = timestamp - now;
  const abs = Math.abs(diff);
  const minutes = Math.round(abs / 60_000);
  const hours = Math.round(abs / 3_600_000);
  const days = Math.round(abs / 86_400_000);
  const future = diff >= 0;

  if (locale === "pl") {
    if (minutes < 1) return "przed chwilą";
    if (minutes < 60) return `${minutes} min ${future ? "za" : "temu"}`;
    if (hours < 24) return `${hours} godz. ${future ? "za" : "temu"}`;
    if (days === 1) return future ? "jutro" : "wczoraj";
    return `${days} dni ${future ? "za" : "temu"}`;
  }

  if (minutes < 1) return "just now";
  if (minutes < 60) return future ? `in ${minutes} min` : `${minutes} min ago`;
  if (hours < 24) return future ? `in ${hours}h` : `${hours}h ago`;
  if (days === 1) return future ? "tomorrow" : "yesterday";
  return future ? `in ${days} days` : `${days} days ago`;
}

export function formatUnitPrice(price: number, amount: number, locale: Locale = DEFAULT_LOCALE): string {
  const unit = amount > 0 ? price / amount : price;
  return `${formatPrice(unit, locale)} ${locale === "pl" ? "/ szt." : "/ ea."}`;
}

export function romanLevel(level: number): string {
  const map = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  return map[level] ?? String(level);
}

// One place for how numbers, money and dates are shown. Everything follows the
// visitor's browser language and timezone; nothing assumes a country.
import type { DateOrder } from "./dates";

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "AED"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];
export const CURRENCY_LABEL: Record<CurrencyCode, string> = {
  USD: "US dollar (USD)", EUR: "Euro (EUR)", GBP: "British pound (GBP)", INR: "Indian rupee (INR)", AED: "UAE dirham (AED)",
};
export const isCurrency = (v: unknown): v is CurrencyCode => typeof v === "string" && (CURRENCIES as readonly string[]).includes(v);

const EURO_REGIONS = new Set(["AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES"]);
/** The browser's languages, most preferred first. */
export const browserLocales = (): string[] => (typeof navigator !== "undefined" && navigator.languages?.length ? [...navigator.languages] : ["en-US"]);

/** A starting currency from the browser's region; US dollar when the region is not one of ours. */
export function defaultCurrency(locales: string[] = browserLocales()): CurrencyCode {
  for (const tag of locales) {
    const region = /[-_]([A-Za-z]{2})\b/.exec(tag)?.[1]?.toUpperCase();
    if (!region) continue;
    if (region === "IN") return "INR";
    if (region === "GB") return "GBP";
    if (region === "AE") return "AED";
    if (region === "US") return "USD";
    if (EURO_REGIONS.has(region)) return "EUR";
  }
  return "USD";
}

/** Whether this browser writes dates day-first or month-first. */
export function defaultDateOrder(locales: string | string[] | undefined = undefined): DateOrder {
  try {
    const parts = new Intl.DateTimeFormat(locales, { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(new Date(2024, 0, 2));
    const firstMonth = parts.findIndex(p => p.type === "month"), firstDay = parts.findIndex(p => p.type === "day");
    return firstMonth < firstDay ? "mdy" : "dmy";
  } catch { return "mdy"; }
}

export const formatNumber = (value: number, options: Intl.NumberFormatOptions = {}) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 2, ...options });

export function formatCurrency(value: number, currency: CurrencyCode = defaultCurrency(), options: Intl.NumberFormatOptions = {}) {
  return value.toLocaleString(undefined, { style: "currency", currency, maximumFractionDigits: 2, ...options });
}

const asDate = (v: Date | string | number | null | undefined) => {
  if (v === null || v === undefined || v === "") return null;
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
};
/** A date in the visitor's language and timezone, e.g. 5 Mar 2026 or Mar 5, 2026. */
export function formatDate(v: Date | string | number | null | undefined, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  const d = asDate(v);
  return d ? d.toLocaleDateString(undefined, options) : "—";
}
export function formatDateTime(v: Date | string | number | null | undefined) {
  const d = asDate(v);
  return d ? d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
}

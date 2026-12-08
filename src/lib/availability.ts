import { PROVIDERS, serviceById } from "./mock-data";
import { priceFor } from "./pricing";
import { DEMO_TIME, formatRange, fromMinutes, toMinutes } from "./time";
import { tr } from "./i18n";
import type { Provider, SearchFilters, ServiceId, TimeWindow } from "./types";

export const WINDOWS: Record<TimeWindow, { label: string; start: string; end: string }> = {
  // getters so the label follows the current language
  any: { get label() { return tr("Any time", "任何时间"); }, start: "06:00", end: "23:30" },
  afternoon: { get label() { return tr("Afternoon (12–5 PM)", "下午（12:00–17:00）"); }, start: "12:00", end: "17:00" },
  evening: { get label() { return tr("Evening (6–9 PM)", "傍晚（18:00–21:00）"); }, start: "18:00", end: "21:00" },
  late: { get label() { return tr("Late (9–11 PM)", "深夜（21:00–23:00）"); }, start: "21:00", end: "23:00" },
};

export const DEFAULT_FILTERS: SearchFilters = {
  service: "drop-in",
  day: 0,
  window: "evening",
  pets: ["cat", "small-dog"],
  verifiedOnly: false,
  maxPrice: 40,
  sort: "recommended",
};

export const PRICE_MIN = 15;
export const PRICE_MAX = 80;

export function availableOn(p: Provider, day: number): boolean {
  return !(day === 0 && p.availability.unavailableToday);
}

/** Overlap between the provider's window and the requested window, or null. */
export function overlap(p: Provider, window: TimeWindow): { start: string; end: string } | null {
  const w = WINDOWS[window];
  const s = Math.max(toMinutes(p.availability.start), toMinutes(w.start));
  const e = Math.min(toMinutes(p.availability.end), toMinutes(w.end));
  return e > s ? { start: fromMinutes(s), end: fromMinutes(e) } : null;
}

export function availabilityLabel(p: Provider, day = 0): string {
  const range = formatRange(p.availability.start, p.availability.end);
  if (!availableOn(p, day)) return tr(`Next available tomorrow, ${range}`, `明天 ${range} 有空`);
  return day === 0 ? tr(`Tonight ${range}`, `今晚 ${range}`) : tr(`Available ${range}`, `可预约 ${range}`);
}

/** Bookable start times (every 30 min) within the provider's window for a service. */
export function slotsFor(p: Provider, service: ServiceId, day: number): string[] {
  if (!availableOn(p, day)) return [];
  const dur = serviceById(service).durationMin;
  const start = toMinutes(p.availability.start);
  const end = toMinutes(p.availability.end);
  // Same-day: hide slots that start within 30 min of the demo clock.
  const now = day === 0 ? toMinutes(DEMO_TIME) + 30 : 0;
  const slots: string[] = [];
  for (let t = start; t + dur <= end; t += 30) if (t >= now) slots.push(fromMinutes(t));
  return slots;
}

export function searchProviders(f: SearchFilters): Provider[] {
  const list = PROVIDERS.filter((p) => {
    const price = priceFor(p, f.service);
    if (!price) return false;
    if (price.price > f.maxPrice) return false;
    if (f.verifiedOnly && !p.verified) return false;
    if (!f.pets.every((k) => p.petKinds.includes(k))) return false;
    if (!availableOn(p, f.day)) return false;
    if (!overlap(p, f.window)) return false;
    return true;
  });
  const by: Record<SearchFilters["sort"], (a: Provider, b: Provider) => number> = {
    recommended: (a, b) => score(b) - score(a),
    price: (a, b) => (a.prices[f.service] ?? 0) - (b.prices[f.service] ?? 0),
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    distance: (a, b) => a.distanceKm - b.distanceKm,
  };
  return [...list].sort(by[f.sort]);
}

/** Recommended = trust first (verification, rating, reviews), then proximity. */
function score(p: Provider) {
  return (p.verified ? 2 : 0) + p.rating + Math.min(p.reviewCount, 50) / 50 - p.distanceKm / 10;
}

// ---- URL <-> filters (so Back preserves the search) ----
export function filtersToParams(f: SearchFilters): URLSearchParams {
  const q = new URLSearchParams();
  q.set("service", f.service);
  q.set("day", String(f.day));
  q.set("time", f.window);
  q.set("pets", f.pets.join(","));
  if (f.verifiedOnly) q.set("verified", "1");
  q.set("max", String(f.maxPrice));
  q.set("sort", f.sort);
  return q;
}

export function paramsToFilters(q: URLSearchParams): SearchFilters {
  const pick = <T extends string>(v: string | null, allowed: readonly T[], d: T): T =>
    v && (allowed as readonly string[]).includes(v) ? (v as T) : d;
  const day = Number(q.get("day"));
  const max = Number(q.get("max"));
  const petsRaw = q.get("pets");
  return {
    service: pick(q.get("service"), ["drop-in", "dog-walk", "pet-sitting"] as const, DEFAULT_FILTERS.service),
    day: Number.isInteger(day) && day >= 0 && day <= 6 ? day : DEFAULT_FILTERS.day,
    window: pick(q.get("time"), ["any", "afternoon", "evening", "late"] as const, DEFAULT_FILTERS.window),
    pets:
      petsRaw === null
        ? DEFAULT_FILTERS.pets
        : (petsRaw.split(",").filter((k) => ["cat", "small-dog", "large-dog"].includes(k)) as SearchFilters["pets"]),
    verifiedOnly: q.get("verified") === "1",
    maxPrice: Number.isFinite(max) && max >= PRICE_MIN && max <= PRICE_MAX ? max : DEFAULT_FILTERS.maxPrice,
    sort: pick(q.get("sort"), ["recommended", "price", "rating", "distance"] as const, DEFAULT_FILTERS.sort),
  };
}

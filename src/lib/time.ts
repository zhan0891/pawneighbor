import { getLang } from "./i18n";

// All scenario dates are computed relative to "now" in Ottawa (America/Toronto)
// so the seeded "tonight" scenario never expires.
export const TZ = "America/Toronto";

/**
 * The seeded scenario always happens "today" at a fixed demo time, so the
 * tonight-booking task works whenever the prototype is opened (even at 11 PM).
 * The demo clock starts at DEMO_TIME and advances with real elapsed time (max 90 min).
 */
export const DEMO_TIME = "16:20";
const MAX_DEMO_DRIFT_MS = 90 * 60_000;

export function demoNow(sessionStartedMs: number, nowMs = Date.now()): string {
  const base = new Date(torontoInstant(torontoDateISO(), DEMO_TIME)).getTime();
  const drift = Math.min(Math.max(nowMs - sessionStartedMs, 0), MAX_DEMO_DRIFT_MS);
  return new Date(base + drift).toISOString();
}

const dateParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** yyyy-mm-dd for a given instant, in Toronto. */
export function torontoDateISO(d: Date = new Date()): string {
  return dateParts.format(d); // en-CA formats as yyyy-mm-dd
}

/** Add days to a yyyy-mm-dd string (calendar arithmetic, no TZ drift). */
export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12));
  return dt.toISOString().slice(0, 10);
}

export function dayOffsetISO(offset: number): string {
  return addDaysISO(torontoDateISO(), offset);
}

/** Difference in days between iso and today (Toronto). */
export function offsetFromToday(iso: string): number {
  const a = Date.UTC(...(splitISO(torontoDateISO()) as [number, number, number]));
  const b = Date.UTC(...(splitISO(iso) as [number, number, number]));
  return Math.round((b - a) / 86_400_000);
}

function splitISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return [y, m - 1, d];
}

const zh = () => getLang() === "zh";
const LOCALE = () => (zh() ? "zh-CN" : "en-CA");

export function dayLabel(offset: number, iso?: string): string {
  if (offset === 0) return zh() ? "今晚" : "Tonight";
  if (offset === 1) return zh() ? "明天" : "Tomorrow";
  if (offset === -1) return zh() ? "昨天" : "Yesterday";
  return formatDate(iso ?? dayOffsetISO(offset), { weekday: "short", month: "short", day: "numeric" });
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(LOCALE(), { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

/** "19:30" -> "7:30 PM" (English) or "19:30" (Chinese) */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (zh()) return `${h}:${String(m).padStart(2, "0")}`;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "18:00","22:00" -> "6–10 PM" (compact) */
export function formatRange(start: string, end: string): string {
  if (zh()) return `${formatTime(start)}–${formatTime(end)}`;
  const s = formatTime(start);
  const e = formatTime(end);
  const sameSuffix = s.slice(-2) === e.slice(-2);
  const strip = (t: string) => t.replace(":00", "").replace(/ (AM|PM)$/, "");
  return sameSuffix ? `${strip(s)}–${strip(e)} ${e.slice(-2)}` : `${s.replace(":00", "")}–${e.replace(":00", "")}`;
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function fromMinutes(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/** Current HH:MM in Toronto. */
export function torontoNowHHMM(d: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  return parts;
}

/** Build an ISO instant for a Toronto local date + time (good enough for display ordering). */
export function torontoInstant(iso: string, hhmm: string): string {
  // Find the UTC offset of Toronto on that date by formatting a probe.
  const probe = new Date(`${iso}T12:00:00Z`);
  const tzName = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "shortOffset" })
    .formatToParts(probe)
    .find((p) => p.type === "timeZoneName")?.value ?? "GMT-5";
  const match = tzName.match(/GMT([+-]\d+)/);
  const offsetH = match ? Number(match[1]) : -5;
  const sign = offsetH <= 0 ? "-" : "+";
  const off = `${sign}${String(Math.abs(offsetH)).padStart(2, "0")}:00`;
  return new Date(`${iso}T${hhmm}:00${off}`).toISOString();
}

/** Format an ISO instant as Toronto-local time, e.g. "7:35 PM". */
export function formatInstantTime(isoInstant: string): string {
  if (zh()) return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(new Date(isoInstant));
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, hour: "numeric", minute: "2-digit" })
    .format(new Date(isoInstant))
    .replace("a.m.", "AM")
    .replace("p.m.", "PM");
}

export function formatInstantDay(isoInstant: string): string {
  const iso = torontoDateISO(new Date(isoInstant));
  const off = offsetFromToday(iso);
  if (off === 0) return zh() ? "今天" : "Today";
  if (off === -1) return zh() ? "昨天" : "Yesterday";
  if (off === 1) return zh() ? "明天" : "Tomorrow";
  return formatDate(iso, { month: "short", day: "numeric" });
}

export function greeting(isoInstant: string): string {
  const h = Number(torontoNowHHMM(new Date(isoInstant)).slice(0, 2));
  if (h < 12) return zh() ? "早上好" : "Good morning";
  if (h < 17) return zh() ? "下午好" : "Good afternoon";
  return zh() ? "晚上好" : "Good evening";
}

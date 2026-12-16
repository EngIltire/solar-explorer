/**
 * Dates are shown in the visitor's own time zone; the simulation itself
 * runs on absolute time (Unix ms), so positions don't depend on it.
 */

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

export function formatSimDate(epochMs: number): string {
  if (!Number.isFinite(epochMs)) return "—";
  return dateFormatter.format(new Date(epochMs));
}

export function formatSimTime(epochMs: number): string {
  if (!Number.isFinite(epochMs)) return "—";
  return timeFormatter.format(new Date(epochMs));
}

const pad = (n: number) => String(n).padStart(2, "0");

/** yyyy-mm-dd in local time, for <input type="date">. */
export function toDateInputValue(epochMs: number): string {
  const d = new Date(epochMs);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Parse yyyy-mm-dd as that local day, at the current local time of day,
 * so picking today's date keeps the clock on "now". Null when invalid.
 */
export function fromDateInputValue(value: string, nowMs = Date.now()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const now = new Date(nowMs);
  const d = new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  );
  // Years 0–99 are treated as 1900s by Date; correct that.
  d.setFullYear(Number(m[1]));
  const ms = d.getTime();
  return Number.isFinite(ms) ? ms : null;
}

function localDayNumber(ms: number): number {
  const d = new Date(ms);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

/** "Now", "Today", "3 days ahead", "4 years 2 months ago"… relative to now. */
export function describeOffset(epochMs: number, nowMs: number): string {
  if (Math.abs(epochMs - nowMs) < 60_000) return "Now";
  const dayDiff = localDayNumber(epochMs) - localDayNumber(nowMs);
  if (dayDiff === 0) return "Today";
  const abs = Math.abs(dayDiff);
  const dir = dayDiff > 0 ? "ahead" : "ago";
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (abs < 31) return `${plural(abs, "day")} ${dir}`;
  const months = Math.round(abs / 30.4375);
  if (months < 12) return `${plural(months, "month")} ${dir}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return `${plural(years, "year")}${rest ? " " + plural(rest, "month") : ""} ${dir}`;
}

const nf = (digits: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });

/** 0.98 AU → "0.983 AU", with km as millions or billions. */
export function formatDistance(au: number, km: number): { au: string; km: string } {
  const kmText = km >= 1e9 ? `${nf(2).format(km / 1e9)} billion km` : `${nf(1).format(km / 1e6)} million km`;
  return { au: `${nf(au < 10 ? 3 : 2).format(au)} AU`, km: kmText };
}

/** Light travel time: "8 min 19 s", "4 h 9 min". */
export function formatLightTime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min ${Math.round(seconds - m * 60)} s`;
  const h = Math.floor(m / 60);
  return `${h} h ${m - h * 60} min`;
}

export function formatSpeed(kmS: number): string {
  return `${nf(1).format(kmS)} km/s`;
}

/**
 * Time zones for screens. SSO (auth-api) owns them and GET /api/v1/auth/me carries both:
 * `profile.timezone` for the signed-in person and `tenant.timezone` for the active organisation.
 * A screen shows times in the person's zone, then the organisation's, then Africa/Nairobi.
 *
 * Each app calls `applyUserTimeZone(me, me.tenant)` once /me loads. From then on the formatters
 * below use that zone unless a call passes its own. Pure TypeScript, safe on the server, where
 * the active zone stays Africa/Nairobi.
 */

export const DEFAULT_TIME_ZONE = 'Africa/Nairobi';

/** The fields of the /me user this module reads. */
export interface TimeZoneUser {
  profile?: { timezone?: string | null } | null;
  timezone?: string | null;
}

/** The fields of the /me tenant this module reads. */
export interface TimeZoneTenant {
  timezone?: string | null;
}

export type DateInput = Date | string | number | null | undefined;

/**
 * Intl options plus a locale. Naming any date or time part (or dateStyle/timeStyle) replaces
 * the formatter's default parts; options such as hour12 alone merge with them.
 */
export interface DateFormatOptions extends Intl.DateTimeFormatOptions {
  /** Defaults to en-KE ("14 Nov 2026"). */
  locale?: string;
  /** Returned for empty input. Unparseable strings come back unchanged. Defaults to ''. */
  fallback?: string;
}

const validity = new Map<string, boolean>();

/** True when this runtime knows the IANA zone name. */
export function isValidTimeZone(zone: unknown): zone is string {
  if (typeof zone !== 'string' || zone.trim() === '') return false;
  const cached = validity.get(zone);
  if (cached !== undefined) return cached;
  let ok = true;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
  } catch {
    ok = false;
  }
  validity.set(zone, ok);
  return ok;
}

// Nobody lives in "UTC": on a person's profile it is a default an old sign-up form stored, and it
// showed every time three hours early in Nairobi.
const NOT_A_PLACE = /^(etc\/)?(utc|gmt|uct|universal|zulu)$/i;

/**
 * The user's zone, then the tenant's, then Africa/Nairobi. Unknown names are skipped, and so is
 * UTC on a person's profile.
 */
export function resolveTimeZone(user?: TimeZoneUser | null, tenant?: TimeZoneTenant | null): string {
  for (const zone of [user?.profile?.timezone, user?.timezone]) {
    const trimmed = typeof zone === 'string' ? zone.trim() : zone;
    if (isValidTimeZone(trimmed) && !NOT_A_PLACE.test(trimmed)) return trimmed;
  }
  const tenantZone = tenant?.timezone?.trim();
  return isValidTimeZone(tenantZone) ? tenantZone : DEFAULT_TIME_ZONE;
}

// The zones live on globalThis so every bundle entry (the root entry and /format each carry a
// copy of this file) and every duplicate install share one value.
interface ZoneStore {
  zone: string;
  /** The organisation's zone. Missing when an older copy of this file made the store. */
  business?: string;
  listeners: Set<() => void>;
}
const STORE_KEY = Symbol.for('@bengo-hub/shared-ui-lib/time-zone');

function store(): ZoneStore {
  const g = globalThis as unknown as Record<symbol, ZoneStore | undefined>;
  let s = g[STORE_KEY];
  if (!s) {
    s = { zone: DEFAULT_TIME_ZONE, listeners: new Set() };
    g[STORE_KEY] = s;
  }
  return s;
}

/** The zone screens use right now. */
export function getActiveTimeZone(): string {
  return store().zone;
}

/** Sets the zone screens use. An unknown name resets it to Africa/Nairobi. */
export function setActiveTimeZone(zone: string | null | undefined): string {
  const s = store();
  const next = isValidTimeZone(zone) ? zone : DEFAULT_TIME_ZONE;
  if (next !== s.zone) {
    s.zone = next;
    s.listeners.forEach((fn) => fn());
  }
  return next;
}

/**
 * The organisation's zone, Africa/Nairobi unless it has another. Days, months and report ranges
 * use this one, not the person's, because the servers cut a business's days in its own zone.
 */
export function getBusinessTimeZone(): string {
  return store().business ?? DEFAULT_TIME_ZONE;
}

/** Resolves the zones from a /me answer and makes them the active ones. Returns the screen zone. */
export function applyUserTimeZone(user?: TimeZoneUser | null, tenant?: TimeZoneTenant | null): string {
  store().business = resolveTimeZone(null, tenant);
  return setActiveTimeZone(resolveTimeZone(user, tenant));
}

/** Calls `listener` whenever the active zone changes. Returns the unsubscribe function. */
export function subscribeTimeZone(listener: () => void): () => void {
  const s = store();
  s.listeners.add(listener);
  return () => {
    s.listeners.delete(listener);
  };
}

function toDate(value: DateInput): Date | null {
  if (value == null || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isCalendarDay(value: DateInput): boolean {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(opts)}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, opts);
    formatters.set(key, f);
  }
  return f;
}

const DATE_PARTS: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
const TIME_PARTS: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
const PART_KEYS = [
  'dateStyle', 'timeStyle', 'weekday', 'era', 'year', 'month', 'day', 'dayPeriod',
  'hour', 'minute', 'second', 'fractionalSecondDigits', 'timeZoneName',
];

function format(
  value: DateInput,
  timeZone: string | null | undefined,
  defaults: Intl.DateTimeFormatOptions,
  options: DateFormatOptions = {},
): string {
  const { locale = 'en-KE', fallback = '', ...intl } = options;
  const date = toDate(value);
  if (!date) return typeof value === 'string' && value !== '' ? value : fallback;
  // A bare "YYYY-MM-DD" is a calendar day, not an instant. It parses as UTC midnight, so we
  // format it in UTC to keep the same day in every zone.
  const zone = isCalendarDay(value) ? 'UTC' : isValidTimeZone(timeZone) ? timeZone : getActiveTimeZone();
  // Like toLocaleString: the default parts apply only when the caller names none of its own.
  const named = intl as Record<string, unknown>;
  const base = PART_KEYS.some((k) => named[k] !== undefined) ? {} : defaults;
  return formatter(locale, { ...base, ...intl, timeZone: zone }).format(date);
}

/** "14 Nov 2026" in the given zone, or the active zone when none is given. */
export function formatDate(value: DateInput, timeZone?: string | null, options?: DateFormatOptions): string {
  return format(value, timeZone, DATE_PARTS, options);
}

/** "14 Nov 2026, 01:30" (24 hour) in the given zone, or the active zone when none is given. */
export function formatDateTime(value: DateInput, timeZone?: string | null, options?: DateFormatOptions): string {
  return format(value, timeZone, { ...DATE_PARTS, ...TIME_PARTS }, options);
}

/** "01:30" (24 hour) in the given zone, or the active zone when none is given. */
export function formatTime(value: DateInput, timeZone?: string | null, options?: DateFormatOptions): string {
  return format(value, timeZone, TIME_PARTS, options);
}

const wallClockFormatters = new Map<string, Intl.DateTimeFormat>();

function wallClockFormatter(zone: string): Intl.DateTimeFormat {
  let f = wallClockFormatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    wallClockFormatters.set(zone, f);
  }
  return f;
}

/**
 * For date-fns `format`, which always reads the browser's own zone: a Date whose local fields
 * (getDate, getHours and so on) show the wall clock of `date` in the given zone, or the active
 * zone. Display only: never send the result to an API, and never pass a calendar day.
 */
export function toUserZone(date: Date, timeZone?: string | null): Date {
  if (Number.isNaN(date.getTime())) return date;
  const zone = isValidTimeZone(timeZone) ? timeZone : getActiveTimeZone();
  const get: Record<string, number> = {};
  for (const p of wallClockFormatter(zone).formatToParts(date)) {
    if (p.type !== 'literal') get[p.type] = Number(p.value);
  }
  const out = new Date(get.year, get.month - 1, get.day, get.hour % 24, get.minute, get.second, date.getMilliseconds());
  out.setFullYear(get.year);
  return out;
}

/**
 * Time zones for screens. SSO (auth-api) owns them and GET /api/v1/auth/me carries both:
 * `profile.timezone` for the signed-in person and `tenant.timezone` for the active organisation.
 * A screen shows times in the person's zone, then the organisation's, then Africa/Nairobi.
 *
 * Each app calls `applyUserTimeZone(me, me.tenant)` once /me loads. From then on the formatters
 * below use that zone unless a call passes its own. Pure TypeScript, safe on the server, where
 * the active zone stays Africa/Nairobi.
 */
declare const DEFAULT_TIME_ZONE = "Africa/Nairobi";
/** The fields of the /me user this module reads. */
interface TimeZoneUser {
    profile?: {
        timezone?: string | null;
    } | null;
    timezone?: string | null;
}
/** The fields of the /me tenant this module reads. */
interface TimeZoneTenant {
    timezone?: string | null;
}
type DateInput = Date | string | number | null | undefined;
/**
 * Intl options plus a locale. Naming any date or time part (or dateStyle/timeStyle) replaces
 * the formatter's default parts; options such as hour12 alone merge with them.
 */
interface DateFormatOptions extends Intl.DateTimeFormatOptions {
    /** Defaults to en-KE ("14 Nov 2026"). */
    locale?: string;
    /** Returned for empty input. Unparseable strings come back unchanged. Defaults to ''. */
    fallback?: string;
}
/** True when this runtime knows the IANA zone name. */
declare function isValidTimeZone(zone: unknown): zone is string;
/**
 * The user's zone, then the tenant's, then Africa/Nairobi. Unknown names are skipped, and so is
 * UTC on a person's profile.
 */
declare function resolveTimeZone(user?: TimeZoneUser | null, tenant?: TimeZoneTenant | null): string;
/** The zone screens use right now. */
declare function getActiveTimeZone(): string;
/** Sets the zone screens use. An unknown name resets it to Africa/Nairobi. */
declare function setActiveTimeZone(zone: string | null | undefined): string;
/**
 * The organisation's zone, Africa/Nairobi unless it has another. Days, months and report ranges
 * use this one, not the person's, because the servers cut a business's days in its own zone.
 */
declare function getBusinessTimeZone(): string;
/** Resolves the zones from a /me answer and makes them the active ones. Returns the screen zone. */
declare function applyUserTimeZone(user?: TimeZoneUser | null, tenant?: TimeZoneTenant | null): string;
/** Calls `listener` whenever the active zone changes. Returns the unsubscribe function. */
declare function subscribeTimeZone(listener: () => void): () => void;
/** "14 Nov 2026" in the given zone, or the active zone when none is given. */
declare function formatDate(value: DateInput, timeZone?: string | null, options?: DateFormatOptions): string;
/** "14 Nov 2026, 01:30" (24 hour) in the given zone, or the active zone when none is given. */
declare function formatDateTime(value: DateInput, timeZone?: string | null, options?: DateFormatOptions): string;
/** "01:30" (24 hour) in the given zone, or the active zone when none is given. */
declare function formatTime(value: DateInput, timeZone?: string | null, options?: DateFormatOptions): string;
/**
 * For date-fns `format`, which always reads the browser's own zone: a Date whose local fields
 * (getDate, getHours and so on) show the wall clock of `date` in the given zone, or the active
 * zone. Display only: never send the result to an API, and never pass a calendar day.
 */
declare function toUserZone(date: Date, timeZone?: string | null): Date;

export { type DateInput as D, type TimeZoneTenant as T, DEFAULT_TIME_ZONE as a, type DateFormatOptions as b, type TimeZoneUser as c, applyUserTimeZone as d, formatDateTime as e, formatDate as f, formatTime as g, getActiveTimeZone as h, getBusinessTimeZone as i, isValidTimeZone as j, subscribeTimeZone as k, resolveTimeZone as r, setActiveTimeZone as s, toUserZone as t };

export { C as CURRENCY_META, a as CurrencyMeta, S as SUPPORTED_CURRENCIES, d as decimalPlacesFor, f as formatCompactCurrency, b as formatCurrency, c as formatMoneyInputValue, e as formatMoneyText, n as normalizeCurrency, p as parseMoneyInput, r as roundMoney } from '../../currency-C6THqd4Q.cjs';
import { D as DateInput } from '../../timezone-B8kxW7JK.cjs';
export { a as DEFAULT_TIME_ZONE, b as DateFormatOptions, T as TimeZoneTenant, c as TimeZoneUser, d as applyUserTimeZone, f as formatDate, e as formatDateTime, g as formatTime, h as getActiveTimeZone, i as getBusinessTimeZone, j as isValidTimeZone, r as resolveTimeZone, s as setActiveTimeZone, k as subscribeTimeZone, t as toUserZone } from '../../timezone-B8kxW7JK.cjs';

/**
 * Calendar days and periods for date fields, filters and reports, as "YYYY-MM-DD" strings.
 *
 * Two rules, owner decision 2026-12-31:
 *  1. A day is the business's day (Africa/Nairobi unless the organisation has another zone).
 *     `new Date().toISOString().slice(0, 10)` is the UTC day, which is yesterday in Nairobi until
 *     3 am, and it turns the first of a month into the last day of the month before.
 *  2. A month is the real month, from its first day. A window of the last 30 days loses its oldest
 *     day every night, so its total can fall on a day with sales.
 *
 * Day arithmetic runs on UTC midnights of the calendar day, so no zone or clock change can move it.
 */

interface DayRange {
    /** First day, YYYY-MM-DD. */
    from: string;
    /** Last day, included, YYYY-MM-DD. */
    to: string;
}
type CalendarPeriod = 'day' | 'week' | 'two_weeks' | 'month' | 'quarter' | 'half_year' | 'year';
/** The calendar day of an instant in the business's zone (or `zone`). Unparseable input gives ''. */
declare function dayISO(value?: DateInput, zone?: string): string;
/** Today in the business's zone. */
declare function todayISO(zone?: string): string;
/** The day `days` later, or earlier when negative. */
declare function addDays(day: string, days: number): string;
/** The same day `months` later. 31 becomes the last day of a shorter month. */
declare function addMonths(day: string, months: number): string;
/** Monday of the day's week. */
declare function startOfWeek(day: string): string;
declare function startOfMonth(day: string): string;
declare function endOfMonth(day: string): string;
/**
 * The days of a period: the running one up to today, or with `back` the whole period that many
 * periods ago. `periodRange('month')` is the first of this month to today, `periodRange('month', 1)`
 * the whole of last month.
 */
declare function periodRange(period: CalendarPeriod, back?: number, today?: string): DayRange;
/**
 * What to compare a period with: the same days of the period before. A whole period is compared
 * with the whole period before it, however many days that has.
 */
declare function previousRange(period: CalendarPeriod, range: DayRange): DayRange;
/** "1 to 31 Dec 2026", so a reader sees which days a figure covers. */
declare function formatDayRange({ from, to }: DayRange, locale?: string): string;

export { type CalendarPeriod, DateInput, type DayRange, addDays, addMonths, dayISO, endOfMonth, formatDayRange, periodRange, previousRange, startOfMonth, startOfWeek, todayISO };

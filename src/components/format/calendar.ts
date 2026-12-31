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
import { getBusinessTimeZone, type DateInput } from './timezone';

export interface DayRange {
  /** First day, YYYY-MM-DD. */
  from: string;
  /** Last day, included, YYYY-MM-DD. */
  to: string;
}

export type CalendarPeriod = 'day' | 'week' | 'two_weeks' | 'month' | 'quarter' | 'half_year' | 'year';

const DAY_MS = 86_400_000;
const BARE_DAY = /^\d{4}-\d{2}-\d{2}$/;

const dayFormatters = new Map<string, Intl.DateTimeFormat>();

/** The calendar day of an instant in the business's zone (or `zone`). Unparseable input gives ''. */
export function dayISO(value: DateInput = new Date(), zone: string = getBusinessTimeZone()): string {
  if (typeof value === 'string' && BARE_DAY.test(value)) return value;
  const date = value instanceof Date ? value : new Date(value ?? NaN);
  if (Number.isNaN(date.getTime())) return '';
  let f = dayFormatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
    dayFormatters.set(zone, f);
  }
  const parts: Record<string, string> = {};
  for (const { type, value: text } of f.formatToParts(date)) parts[type] = text;
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** Today in the business's zone. */
export function todayISO(zone?: string): string {
  return dayISO(new Date(), zone);
}

function utc(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The day `days` later, or earlier when negative. */
export function addDays(day: string, days: number): string {
  return iso(new Date(utc(day).getTime() + days * DAY_MS));
}

/** The same day `months` later. 31 becomes the last day of a shorter month. */
export function addMonths(day: string, months: number): string {
  const d = utc(day);
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last))));
}

/** Monday of the day's week. */
export function startOfWeek(day: string): string {
  return addDays(day, -((utc(day).getUTCDay() + 6) % 7));
}

export function startOfMonth(day: string): string {
  return `${day.slice(0, 7)}-01`;
}

export function endOfMonth(day: string): string {
  return addDays(addMonths(startOfMonth(day), 1), -1);
}

const PERIOD_MONTHS = { month: 1, quarter: 3, half_year: 6, year: 12 } as const;
const PERIOD_DAYS = { day: 1, week: 7, two_weeks: 14 } as const;

function isMonthPeriod(period: CalendarPeriod): period is keyof typeof PERIOD_MONTHS {
  return period in PERIOD_MONTHS;
}

function periodStart(period: CalendarPeriod, day: string): string {
  if (period === 'day') return day;
  if (period === 'week') return startOfWeek(day);
  if (period === 'two_weeks') return addDays(startOfWeek(day), -7);
  const size = PERIOD_MONTHS[period];
  const month = Number(day.slice(5, 7));
  return addMonths(startOfMonth(day), -((month - 1) % size));
}

function shift(period: CalendarPeriod, start: string, periods: number): string {
  return isMonthPeriod(period) ? addMonths(start, periods * PERIOD_MONTHS[period]) : addDays(start, periods * PERIOD_DAYS[period]);
}

/**
 * The days of a period: the running one up to today, or with `back` the whole period that many
 * periods ago. `periodRange('month')` is the first of this month to today, `periodRange('month', 1)`
 * the whole of last month.
 */
export function periodRange(period: CalendarPeriod, back = 0, today: string = todayISO()): DayRange {
  const start = periodStart(period, today);
  if (back <= 0) return { from: start, to: today };
  const from = shift(period, start, -back);
  return { from, to: addDays(shift(period, from, 1), -1) };
}

/**
 * What to compare a period with: the same days of the period before. A whole period is compared
 * with the whole period before it, however many days that has.
 */
export function previousRange(period: CalendarPeriod, range: DayRange): DayRange {
  const from = shift(period, range.from, -1);
  const lastBefore = addDays(range.from, -1);
  const whole = range.to === addDays(shift(period, range.from, 1), -1);
  if (whole) return { from, to: lastBefore };
  const days = Math.round((utc(range.to).getTime() - utc(range.from).getTime()) / DAY_MS);
  const to = isMonthPeriod(period) ? addMonths(range.to, -PERIOD_MONTHS[period]) : addDays(from, days);
  return { from, to: to > lastBefore ? lastBefore : to };
}

const rangeFormatters = new Map<string, Intl.DateTimeFormat>();

/** "1 to 31 Dec 2026", so a reader sees which days a figure covers. */
export function formatDayRange({ from, to }: DayRange, locale = 'en-KE'): string {
  let f = rangeFormatters.get(locale);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short' });
    rangeFormatters.set(locale, f);
  }
  const month = (day: string) => f.format(utc(day));
  const date = (day: string) => String(Number(day.slice(8)));
  const end = `${date(to)} ${month(to)} ${to.slice(0, 4)}`;
  if (from === to) return end;
  if (from.slice(0, 4) !== to.slice(0, 4)) return `${date(from)} ${month(from)} ${from.slice(0, 4)} to ${end}`;
  if (from.slice(0, 7) !== to.slice(0, 7)) return `${date(from)} ${month(from)} to ${end}`;
  return `${date(from)} to ${end}`;
}

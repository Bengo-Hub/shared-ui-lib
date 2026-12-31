/**
 * `@bengo-hub/shared-ui-lib/format`: money and date formatting with nothing else attached.
 * Dates show in the signed-in user's time zone (see timezone.ts).
 *
 * The same functions as `/payments`, but importing them from here never pulls the payment
 * modal or its UI into a page. Use this entry on light pages (public, guest, first-load
 * budgets) that only need to print an amount.
 */
export {
  CURRENCY_META,
  SUPPORTED_CURRENCIES,
  decimalPlacesFor,
  formatCurrency,
  formatCompactCurrency,
  normalizeCurrency,
  parseMoneyInput,
  roundMoney,
  formatMoneyInputValue,
  formatMoneyText,
  type CurrencyMeta,
} from '../payments/currency';
export {
  DEFAULT_TIME_ZONE,
  isValidTimeZone,
  resolveTimeZone,
  getActiveTimeZone,
  getBusinessTimeZone,
  setActiveTimeZone,
  applyUserTimeZone,
  subscribeTimeZone,
  formatDate,
  formatDateTime,
  formatTime,
  toUserZone,
  type TimeZoneUser,
  type TimeZoneTenant,
  type DateInput,
  type DateFormatOptions,
} from './timezone';
export {
  dayISO,
  todayISO,
  addDays,
  addMonths,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  periodRange,
  previousRange,
  formatDayRange,
  type DayRange,
  type CalendarPeriod,
} from './calendar';
// The React hook useUserTimeZone is exported from the package root only, so this entry stays free
// of React and server components can format dates from it.

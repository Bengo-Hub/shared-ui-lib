'use strict';

// src/components/payments/currency.ts
var CURRENCY_META = {
  KES: { code: "KES", name: "Kenyan Shilling", symbol: "Ksh", decimalPlaces: 2 },
  USD: { code: "USD", name: "US Dollar", symbol: "$", decimalPlaces: 2 },
  EUR: { code: "EUR", name: "Euro", symbol: "\u20AC", decimalPlaces: 2 },
  GBP: { code: "GBP", name: "British Pound", symbol: "\xA3", decimalPlaces: 2 },
  UGX: { code: "UGX", name: "Ugandan Shilling", symbol: "USh", decimalPlaces: 0 },
  TZS: { code: "TZS", name: "Tanzanian Shilling", symbol: "TSh", decimalPlaces: 2 },
  ZAR: { code: "ZAR", name: "South African Rand", symbol: "R", decimalPlaces: 2 },
  NGN: { code: "NGN", name: "Nigerian Naira", symbol: "\u20A6", decimalPlaces: 2 },
  GHS: { code: "GHS", name: "Ghanaian Cedi", symbol: "GH\u20B5", decimalPlaces: 2 },
  RWF: { code: "RWF", name: "Rwandan Franc", symbol: "FRw", decimalPlaces: 0 },
  ETB: { code: "ETB", name: "Ethiopian Birr", symbol: "Br", decimalPlaces: 2 },
  EGP: { code: "EGP", name: "Egyptian Pound", symbol: "E\xA3", decimalPlaces: 2 },
  INR: { code: "INR", name: "Indian Rupee", symbol: "\u20B9", decimalPlaces: 2 },
  CNY: { code: "CNY", name: "Chinese Yuan", symbol: "\xA5", decimalPlaces: 2 },
  JPY: { code: "JPY", name: "Japanese Yen", symbol: "\xA5", decimalPlaces: 0 },
  CAD: { code: "CAD", name: "Canadian Dollar", symbol: "C$", decimalPlaces: 2 },
  AUD: { code: "AUD", name: "Australian Dollar", symbol: "A$", decimalPlaces: 2 },
  CHF: { code: "CHF", name: "Swiss Franc", symbol: "CHF", decimalPlaces: 2 },
  AED: { code: "AED", name: "UAE Dirham", symbol: "\u062F.\u0625", decimalPlaces: 2 },
  SAR: { code: "SAR", name: "Saudi Riyal", symbol: "\uFDFC", decimalPlaces: 2 }
};
var SUPPORTED_CURRENCIES = Object.keys(CURRENCY_META);
function decimalPlacesFor(currency) {
  return CURRENCY_META[currency]?.decimalPlaces ?? 2;
}
function formatCurrency(amount, currency = "KES") {
  const dp = decimalPlacesFor(currency);
  try {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency,
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    }).format(Number(amount ?? 0));
  } catch {
    const meta = CURRENCY_META[currency];
    const n = Number(amount ?? 0);
    return `${meta?.symbol ?? currency} ${n.toLocaleString(void 0, { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
  }
}
function formatCompactCurrency(amount, currency = "KES") {
  const n = Number(amount) || 0;
  const abs = Math.abs(n);
  if (abs < 1e3) return formatCurrency(n, currency);
  const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
  for (const [div, suffix] of units) {
    if (abs >= div) {
      const v = n / div;
      const truncated = Math.trunc(v * 10) / 10;
      const s = truncated.toFixed(1).replace(/\.0$/, "");
      return `${currency} ${s}${suffix}`;
    }
  }
  return formatCurrency(n, currency);
}
function normalizeCurrency(code) {
  const c = (code ?? "").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(c) ? c : "";
}
function parseMoneyInput(text) {
  if (text == null) return null;
  let cleaned = String(text).replace(/[\s,_]/g, "").replace(/^[^\d.-]+/, "");
  let multiplier = 1;
  const suffix = /[kmb]$/i.exec(cleaned);
  if (suffix) {
    multiplier = MONEY_SUFFIXES[suffix[0].toLowerCase()];
    cleaned = cleaned.slice(0, -1);
  }
  if (cleaned === "" || cleaned === "." || cleaned === "-") return null;
  if (!/^-?\d*\.?\d*$/.test(cleaned)) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 0) return null;
  return multiplier === 1 ? n : Number((n * multiplier).toPrecision(15));
}
var MONEY_SUFFIXES = { k: 1e3, m: 1e6, b: 1e9 };
function roundMoney(amount, currency) {
  const f = 10 ** decimalPlacesFor(normalizeCurrency(currency) || "KES");
  return Math.round(amount * f) / f;
}
function formatMoneyInputValue(amount, currency) {
  if (amount == null || !Number.isFinite(amount)) return "";
  const dp = decimalPlacesFor(normalizeCurrency(currency) || "KES");
  const rounded = roundMoney(amount, currency);
  const whole = Number.isInteger(rounded);
  return rounded.toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : dp,
    maximumFractionDigits: dp
  });
}
function formatMoneyText(amount, currency) {
  const code = normalizeCurrency(currency) || "KES";
  const v = formatMoneyInputValue(amount ?? 0, code);
  return `${code} ${v}`;
}

// src/components/format/timezone.ts
var DEFAULT_TIME_ZONE = "Africa/Nairobi";
var validity = /* @__PURE__ */ new Map();
function isValidTimeZone(zone) {
  if (typeof zone !== "string" || zone.trim() === "") return false;
  const cached = validity.get(zone);
  if (cached !== void 0) return cached;
  let ok = true;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
  } catch {
    ok = false;
  }
  validity.set(zone, ok);
  return ok;
}
var NOT_A_PLACE = /^(etc\/)?(utc|gmt|uct|universal|zulu)$/i;
function resolveTimeZone(user, tenant) {
  for (const zone of [user?.profile?.timezone, user?.timezone]) {
    const trimmed = typeof zone === "string" ? zone.trim() : zone;
    if (isValidTimeZone(trimmed) && !NOT_A_PLACE.test(trimmed)) return trimmed;
  }
  const tenantZone = tenant?.timezone?.trim();
  return isValidTimeZone(tenantZone) ? tenantZone : DEFAULT_TIME_ZONE;
}
var STORE_KEY = /* @__PURE__ */ Symbol.for("@bengo-hub/shared-ui-lib/time-zone");
function store() {
  const g = globalThis;
  let s = g[STORE_KEY];
  if (!s) {
    s = { zone: DEFAULT_TIME_ZONE, listeners: /* @__PURE__ */ new Set() };
    g[STORE_KEY] = s;
  }
  return s;
}
function getActiveTimeZone() {
  return store().zone;
}
function setActiveTimeZone(zone) {
  const s = store();
  const next = isValidTimeZone(zone) ? zone : DEFAULT_TIME_ZONE;
  if (next !== s.zone) {
    s.zone = next;
    s.listeners.forEach((fn) => fn());
  }
  return next;
}
function getBusinessTimeZone() {
  return store().business ?? DEFAULT_TIME_ZONE;
}
function applyUserTimeZone(user, tenant) {
  store().business = resolveTimeZone(null, tenant);
  return setActiveTimeZone(resolveTimeZone(user, tenant));
}
function subscribeTimeZone(listener) {
  const s = store();
  s.listeners.add(listener);
  return () => {
    s.listeners.delete(listener);
  };
}
function toDate(value) {
  if (value == null || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
function isCalendarDay(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
var formatters = /* @__PURE__ */ new Map();
function formatter(locale, opts) {
  const key = `${locale}|${JSON.stringify(opts)}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, opts);
    formatters.set(key, f);
  }
  return f;
}
var DATE_PARTS = { day: "2-digit", month: "short", year: "numeric" };
var TIME_PARTS = { hour: "2-digit", minute: "2-digit", hour12: false };
var PART_KEYS = [
  "dateStyle",
  "timeStyle",
  "weekday",
  "era",
  "year",
  "month",
  "day",
  "dayPeriod",
  "hour",
  "minute",
  "second",
  "fractionalSecondDigits",
  "timeZoneName"
];
function format(value, timeZone, defaults, options = {}) {
  const { locale = "en-KE", fallback = "", ...intl } = options;
  const date = toDate(value);
  if (!date) return typeof value === "string" && value !== "" ? value : fallback;
  const zone = isCalendarDay(value) ? "UTC" : isValidTimeZone(timeZone) ? timeZone : getActiveTimeZone();
  const named = intl;
  const base = PART_KEYS.some((k) => named[k] !== void 0) ? {} : defaults;
  return formatter(locale, { ...base, ...intl, timeZone: zone }).format(date);
}
function formatDate(value, timeZone, options) {
  return format(value, timeZone, DATE_PARTS, options);
}
function formatDateTime(value, timeZone, options) {
  return format(value, timeZone, { ...DATE_PARTS, ...TIME_PARTS }, options);
}
function formatTime(value, timeZone, options) {
  return format(value, timeZone, TIME_PARTS, options);
}
var wallClockFormatters = /* @__PURE__ */ new Map();
function wallClockFormatter(zone) {
  let f = wallClockFormatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    wallClockFormatters.set(zone, f);
  }
  return f;
}
function toUserZone(date, timeZone) {
  if (Number.isNaN(date.getTime())) return date;
  const zone = isValidTimeZone(timeZone) ? timeZone : getActiveTimeZone();
  const get = {};
  for (const p of wallClockFormatter(zone).formatToParts(date)) {
    if (p.type !== "literal") get[p.type] = Number(p.value);
  }
  const out = new Date(get.year, get.month - 1, get.day, get.hour % 24, get.minute, get.second, date.getMilliseconds());
  out.setFullYear(get.year);
  return out;
}

// src/components/format/calendar.ts
var DAY_MS = 864e5;
var BARE_DAY = /^\d{4}-\d{2}-\d{2}$/;
var dayFormatters = /* @__PURE__ */ new Map();
function dayISO(value = /* @__PURE__ */ new Date(), zone = getBusinessTimeZone()) {
  if (typeof value === "string" && BARE_DAY.test(value)) return value;
  const date = value instanceof Date ? value : new Date(value ?? NaN);
  if (Number.isNaN(date.getTime())) return "";
  let f = dayFormatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
    dayFormatters.set(zone, f);
  }
  const parts = {};
  for (const { type, value: text } of f.formatToParts(date)) parts[type] = text;
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function todayISO(zone) {
  return dayISO(/* @__PURE__ */ new Date(), zone);
}
function utc(day) {
  return /* @__PURE__ */ new Date(`${day}T00:00:00Z`);
}
function iso(date) {
  return date.toISOString().slice(0, 10);
}
function addDays(day, days) {
  return iso(new Date(utc(day).getTime() + days * DAY_MS));
}
function addMonths(day, months) {
  const d = utc(day);
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last))));
}
function startOfWeek(day) {
  return addDays(day, -((utc(day).getUTCDay() + 6) % 7));
}
function startOfMonth(day) {
  return `${day.slice(0, 7)}-01`;
}
function endOfMonth(day) {
  return addDays(addMonths(startOfMonth(day), 1), -1);
}
var PERIOD_MONTHS = { month: 1, quarter: 3, half_year: 6, year: 12 };
var PERIOD_DAYS = { day: 1, week: 7, two_weeks: 14 };
function isMonthPeriod(period) {
  return period in PERIOD_MONTHS;
}
function periodStart(period, day) {
  if (period === "day") return day;
  if (period === "week") return startOfWeek(day);
  if (period === "two_weeks") return addDays(startOfWeek(day), -7);
  const size = PERIOD_MONTHS[period];
  const month = Number(day.slice(5, 7));
  return addMonths(startOfMonth(day), -((month - 1) % size));
}
function shift(period, start, periods) {
  return isMonthPeriod(period) ? addMonths(start, periods * PERIOD_MONTHS[period]) : addDays(start, periods * PERIOD_DAYS[period]);
}
function periodRange(period, back = 0, today = todayISO()) {
  const start = periodStart(period, today);
  if (back <= 0) return { from: start, to: today };
  const from = shift(period, start, -back);
  return { from, to: addDays(shift(period, from, 1), -1) };
}
function previousRange(period, range) {
  const from = shift(period, range.from, -1);
  const lastBefore = addDays(range.from, -1);
  const whole = range.to === addDays(shift(period, range.from, 1), -1);
  if (whole) return { from, to: lastBefore };
  const days = Math.round((utc(range.to).getTime() - utc(range.from).getTime()) / DAY_MS);
  const to = isMonthPeriod(period) ? addMonths(range.to, -PERIOD_MONTHS[period]) : addDays(from, days);
  return { from, to: to > lastBefore ? lastBefore : to };
}
var rangeFormatters = /* @__PURE__ */ new Map();
function formatDayRange({ from, to }, locale = "en-KE") {
  let f = rangeFormatters.get(locale);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, { timeZone: "UTC", month: "short" });
    rangeFormatters.set(locale, f);
  }
  const month = (day) => f.format(utc(day));
  const date = (day) => String(Number(day.slice(8)));
  const end = `${date(to)} ${month(to)} ${to.slice(0, 4)}`;
  if (from === to) return end;
  if (from.slice(0, 4) !== to.slice(0, 4)) return `${date(from)} ${month(from)} ${from.slice(0, 4)} to ${end}`;
  if (from.slice(0, 7) !== to.slice(0, 7)) return `${date(from)} ${month(from)} to ${end}`;
  return `${date(from)} to ${end}`;
}

exports.CURRENCY_META = CURRENCY_META;
exports.DEFAULT_TIME_ZONE = DEFAULT_TIME_ZONE;
exports.SUPPORTED_CURRENCIES = SUPPORTED_CURRENCIES;
exports.addDays = addDays;
exports.addMonths = addMonths;
exports.applyUserTimeZone = applyUserTimeZone;
exports.dayISO = dayISO;
exports.decimalPlacesFor = decimalPlacesFor;
exports.endOfMonth = endOfMonth;
exports.formatCompactCurrency = formatCompactCurrency;
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
exports.formatDateTime = formatDateTime;
exports.formatDayRange = formatDayRange;
exports.formatMoneyInputValue = formatMoneyInputValue;
exports.formatMoneyText = formatMoneyText;
exports.formatTime = formatTime;
exports.getActiveTimeZone = getActiveTimeZone;
exports.getBusinessTimeZone = getBusinessTimeZone;
exports.isValidTimeZone = isValidTimeZone;
exports.normalizeCurrency = normalizeCurrency;
exports.parseMoneyInput = parseMoneyInput;
exports.periodRange = periodRange;
exports.previousRange = previousRange;
exports.resolveTimeZone = resolveTimeZone;
exports.roundMoney = roundMoney;
exports.setActiveTimeZone = setActiveTimeZone;
exports.startOfMonth = startOfMonth;
exports.startOfWeek = startOfWeek;
exports.subscribeTimeZone = subscribeTimeZone;
exports.toUserZone = toUserZone;
exports.todayISO = todayISO;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
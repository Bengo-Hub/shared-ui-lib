/**
 * Birthdays as the CRM keeps them (marketflow-api Contact): month and day, year optional.
 * Every customer entry point (sign up, POS, treasury, ordering, CRM import) sends this shape,
 * so the parsing and checks live here once and match the API's ParseBirthday/ValidateBirthday.
 */
export interface Birthday {
  month: number;
  day: number;
  /** Optional; many customers share only the day and month. */
  year?: number;
}

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** Returns an error message, or null when the birthday is valid. 29 Feb is fine without a year. */
export function validateBirthday(b: Birthday, today: Date = new Date()): string | null {
  if (!Number.isInteger(b.month) || b.month < 1 || b.month > 12) return 'Choose a month';
  const max = DAYS_IN_MONTH[b.month - 1];
  if (!Number.isInteger(b.day) || b.day < 1 || b.day > max) return 'Choose a valid day for that month';
  if (b.year !== undefined && b.year !== 0) {
    if (!Number.isInteger(b.year) || b.year < 1900) return 'Enter a year from 1900';
    if (b.month === 2 && b.day === 29 && !isLeap(b.year)) return `${b.year} has no 29 February`;
    if (new Date(b.year, b.month - 1, b.day) > today) return 'A birthday cannot be in the future';
  }
  return null;
}

/**
 * Reads "DD/MM", "DD/MM/YYYY", "YYYY-MM-DD", "MM-DD" or an ISO timestamp, as found in
 * spreadsheets and imports. Returns null for blank or unreadable text.
 */
export function parseBirthday(raw: string | null | undefined): Birthday | null {
  const s = (raw ?? '').trim();
  if (!s) return null;
  let m = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(s);
  if (m) {
    const b: Birthday = { day: +m[1], month: +m[2], ...(m[3] ? { year: +m[3] } : {}) };
    return validateBirthday(b) ? null : b;
  }
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(s);
  if (m) {
    const b: Birthday = { year: +m[1], month: +m[2], day: +m[3] };
    return validateBirthday(b) ? null : b;
  }
  m = /^(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) {
    const b: Birthday = { month: +m[1], day: +m[2] };
    return validateBirthday(b) ? null : b;
  }
  return null;
}

/** "DD/MM" or "DD/MM/YYYY", the way the API's display field reads. */
export function formatBirthday(b: Birthday | null | undefined): string {
  if (!b) return '';
  const dd = String(b.day).padStart(2, '0');
  const mm = String(b.month).padStart(2, '0');
  return b.year ? `${dd}/${mm}/${b.year}` : `${dd}/${mm}`;
}

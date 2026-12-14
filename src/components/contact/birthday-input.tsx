'use client';

import { useId } from 'react';
import { validateBirthday, type Birthday } from './birthday';

export interface BirthdayInputProps {
  value?: Birthday | null;
  /** Called with null when the person clears the day or month. */
  onChange: (value: Birthday | null) => void;
  label?: string;
  /** Shown under the fields, e.g. why the business asks. */
  hint?: string;
  /** Lets the year be entered (optional either way). Default true. */
  withYear?: boolean;
  disabled?: boolean;
  className?: string;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const fieldClass =
  'h-10 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50';

/**
 * Optional birthday: day and month selects plus an optional year, the shape the CRM stores.
 * Used by every customer entry point so the field looks and validates the same everywhere.
 */
export function BirthdayInput({
  value,
  onChange,
  label = 'Birthday (optional)',
  hint = 'So we can send you a birthday greeting. The year is optional.',
  withYear = true,
  disabled,
  className,
}: BirthdayInputProps) {
  const id = useId();
  const day = value?.day ?? 0;
  const month = value?.month ?? 0;
  const year = value?.year;

  const emit = (next: { day: number; month: number; year?: number }) => {
    if (!next.day || !next.month) {
      onChange(next.day || next.month ? ({ day: next.day, month: next.month, year: next.year } as Birthday) : null);
      return;
    }
    onChange({ day: next.day, month: next.month, ...(next.year ? { year: next.year } : {}) });
  };

  const error = day && month ? validateBirthday({ day, month, year }) : null;

  return (
    <div className={className}>
      <label htmlFor={`${id}-day`} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <div className="flex gap-2">
        <select
          id={`${id}-day`}
          aria-label="Day"
          className={fieldClass}
          value={day || ''}
          disabled={disabled}
          onChange={(e) => emit({ day: Number(e.target.value) || 0, month, year })}
        >
          <option value="">Day</option>
          {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          aria-label="Month"
          className={`${fieldClass} flex-1`}
          value={month || ''}
          disabled={disabled}
          onChange={(e) => emit({ day, month: Number(e.target.value) || 0, year })}
        >
          <option value="">Month</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
        {withYear && (
          <input
            aria-label="Year (optional)"
            className={`${fieldClass} w-24`}
            inputMode="numeric"
            placeholder="Year"
            maxLength={4}
            value={year ? String(year) : ''}
            disabled={disabled}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
              emit({ day, month, year: digits.length === 4 ? Number(digits) : undefined });
            }}
          />
        )}
      </div>
      {error ? (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

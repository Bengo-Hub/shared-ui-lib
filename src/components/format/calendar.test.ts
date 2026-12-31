// node --test src/components/format/calendar.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  addMonths,
  dayISO,
  endOfMonth,
  formatDayRange,
  periodRange,
  previousRange,
  startOfMonth,
  startOfWeek,
} from './calendar.ts';
import { DEFAULT_TIME_ZONE, applyUserTimeZone, getActiveTimeZone, getBusinessTimeZone, setActiveTimeZone } from './timezone.ts';

test('a day is the Nairobi day, also between midnight and 3 am', () => {
  assert.equal(dayISO('2026-12-31T21:30:00Z'), '2027-01-01');
  assert.equal(dayISO('2026-12-31T20:59:59Z'), '2026-12-31');
  assert.equal(dayISO(new Date('2026-11-30T21:00:00Z')), '2026-12-01');
  assert.equal(dayISO('2026-12-31T21:30:00Z', 'UTC'), '2026-12-31');
});

test('a bare calendar day stays the same day', () => {
  assert.equal(dayISO('2026-12-01'), '2026-12-01');
});

test('days follow the business, not the zone on a person\'s profile', () => {
  applyUserTimeZone({ profile: { timezone: 'America/New_York' } }, { timezone: 'Africa/Nairobi' });
  assert.equal(getActiveTimeZone(), 'America/New_York');
  assert.equal(getBusinessTimeZone(), 'Africa/Nairobi');
  assert.equal(dayISO('2026-12-31T21:30:00Z'), '2027-01-01');
  setActiveTimeZone(DEFAULT_TIME_ZONE);
});

test('UTC on a profile was never a choice, so the business zone is used', () => {
  applyUserTimeZone({ profile: { timezone: 'UTC' } }, { timezone: 'Africa/Nairobi' });
  assert.equal(getActiveTimeZone(), 'Africa/Nairobi');
  applyUserTimeZone({ profile: { timezone: 'Etc/UTC' } }, null);
  assert.equal(getActiveTimeZone(), 'Africa/Nairobi');
});

test('day and month steps', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(addMonths('2026-12-31', -1), '2026-11-30');
  assert.equal(addMonths('2026-03-31', -1), '2026-02-28');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
  assert.equal(startOfMonth('2026-12-30'), '2026-12-01');
  assert.equal(endOfMonth('2026-11-02'), '2026-11-30');
  assert.equal(startOfWeek('2026-12-31'), '2026-12-28'); // Thursday to Monday
  assert.equal(startOfWeek('2026-12-28'), '2026-12-28');
  assert.equal(startOfWeek('2027-01-03'), '2026-12-28'); // Sunday belongs to the week before
});

test('the month is the real month, so a big day never drops out of it', () => {
  assert.deepEqual(periodRange('month', 0, '2026-12-29'), { from: '2026-12-01', to: '2026-12-29' });
  assert.deepEqual(periodRange('month', 0, '2026-12-30'), { from: '2026-12-01', to: '2026-12-30' });
  assert.deepEqual(periodRange('month', 0, '2027-01-01'), { from: '2027-01-01', to: '2027-01-01' });
});

test('an earlier period is shown whole', () => {
  assert.deepEqual(periodRange('month', 1, '2027-01-01'), { from: '2026-12-01', to: '2026-12-31' });
  assert.deepEqual(periodRange('day', 1, '2027-01-01'), { from: '2026-12-31', to: '2026-12-31' });
  assert.deepEqual(periodRange('week', 1, '2026-12-31'), { from: '2026-12-21', to: '2026-12-27' });
  assert.deepEqual(periodRange('quarter', 1, '2027-02-10'), { from: '2026-10-01', to: '2026-12-31' });
  assert.deepEqual(periodRange('half_year', 1, '2026-07-01'), { from: '2026-01-01', to: '2026-06-30' });
  assert.deepEqual(periodRange('year', 1, '2027-01-01'), { from: '2026-01-01', to: '2026-12-31' });
});

test('the other running periods start on their real first day', () => {
  assert.deepEqual(periodRange('day', 0, '2026-12-31'), { from: '2026-12-31', to: '2026-12-31' });
  assert.deepEqual(periodRange('week', 0, '2026-12-31'), { from: '2026-12-28', to: '2026-12-31' });
  assert.deepEqual(periodRange('two_weeks', 0, '2026-12-31'), { from: '2026-12-21', to: '2026-12-31' });
  assert.deepEqual(periodRange('two_weeks', 1, '2026-12-31'), { from: '2026-12-07', to: '2026-12-20' });
  assert.deepEqual(periodRange('quarter', 0, '2026-12-31'), { from: '2026-10-01', to: '2026-12-31' });
  assert.deepEqual(periodRange('half_year', 0, '2026-12-31'), { from: '2026-07-01', to: '2026-12-31' });
  assert.deepEqual(periodRange('year', 0, '2026-12-31'), { from: '2026-01-01', to: '2026-12-31' });
});

test('a running month is compared with the same days of the month before', () => {
  assert.deepEqual(previousRange('month', { from: '2026-12-01', to: '2026-12-15' }), { from: '2026-11-01', to: '2026-11-15' });
  assert.deepEqual(previousRange('month', { from: '2026-03-01', to: '2026-03-30' }), { from: '2026-02-01', to: '2026-02-28' });
  assert.deepEqual(previousRange('month', { from: '2026-12-01', to: '2026-12-31' }), { from: '2026-11-01', to: '2026-11-30' });
  // The whole of February is compared with the whole of January, not with its first 28 days.
  assert.deepEqual(previousRange('month', { from: '2026-02-01', to: '2026-02-28' }), { from: '2026-01-01', to: '2026-01-31' });
});

test('the other periods compare the same way', () => {
  assert.deepEqual(previousRange('day', { from: '2027-01-01', to: '2027-01-01' }), { from: '2026-12-31', to: '2026-12-31' });
  assert.deepEqual(previousRange('week', { from: '2026-12-28', to: '2026-12-31' }), { from: '2026-12-21', to: '2026-12-24' });
  assert.deepEqual(previousRange('quarter', { from: '2026-10-01', to: '2026-12-31' }), { from: '2026-07-01', to: '2026-09-30' });
  assert.deepEqual(previousRange('year', { from: '2026-01-01', to: '2026-12-31' }), { from: '2025-01-01', to: '2025-12-31' });
});

test('a range is written with its days', () => {
  assert.equal(formatDayRange({ from: '2026-12-01', to: '2026-12-31' }), '1 to 31 Dec 2026');
  assert.equal(formatDayRange({ from: '2026-10-01', to: '2026-12-31' }), '1 Oct to 31 Dec 2026');
  assert.equal(formatDayRange({ from: '2026-12-28', to: '2027-01-03' }), '28 Dec 2026 to 3 Jan 2027');
  assert.equal(formatDayRange({ from: '2026-12-31', to: '2026-12-31' }), '31 Dec 2026');
});

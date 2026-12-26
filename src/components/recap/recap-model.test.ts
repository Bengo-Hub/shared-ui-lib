import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cardColours,
  cardFileName,
  clampIndex,
  periodText,
  recapLabels,
  statusText,
  textOn,
  visibleCards,
  wrapText,
  recapSeasonYear,
  teaserCards,
  readFlag,
  writeFlag,
  subscribeRecapFlags,
  recapSeenKey,
} from './recap-model.ts';
import type { Recap, RecapCard } from './types.ts';
import { RECAP_MAX_POLLS, asRecap, isRecapComputing, normaliseRecapResult, recapPollDelay } from './recap-result.ts';

test('a 202 body is computing, an empty 204 body is no recap', () => {
  assert.deepEqual(normaliseRecapResult({ status: 'computing' }), { status: 'computing' });
  assert.equal(normaliseRecapResult(''), null);
  assert.equal(normaliseRecapResult({ year: 2026 }), null);
  const r = normaliseRecapResult({ year: 2026, cards: [] });
  assert.ok(r && !isRecapComputing(r));
  assert.equal(asRecap({ status: 'computing' }), null);
});

test('polling backs off and stops', () => {
  assert.equal(recapPollDelay(0), 5000);
  assert.equal(recapPollDelay(1), 10_000);
  assert.equal(recapPollDelay(5), 40_000);
  assert.equal(recapPollDelay(-3), 5000);
  assert.equal(recapPollDelay(RECAP_MAX_POLLS), false);
});

const recap: Recap = {
  contract: 1,
  scope: 'business',
  year: 2026,
  label: 'Year in Review',
  locale: 'en',
  timezone: 'Africa/Nairobi',
  period_from: '2025-12-31T21:00:00Z',
  period_to: '2026-12-31T21:00:00Z',
  covered_to: '2026-12-24T07:00:00Z',
  final: false,
  computed_at: '2026-12-24T07:00:00Z',
  version: 1,
  sources: ['pos'],
  cards: [
    { kind: 'stat', key: 'revenue', source: 'pos', title: 'Total sales', value: 10, unit: 'KES', display: 'KES 10' },
    { kind: 'stat', key: 'blank', source: 'pos', title: '', value: 0, display: '' },
  ],
};

test('period text uses the recap timezone and marks a running year', () => {
  const l = recapLabels('en');
  assert.equal(periodText(recap, l), '1 Jan 2026 to 24 Dec 2026');
  assert.equal(statusText(recap, l), '1 Jan 2026 to 24 Dec 2026 · Year so far');
  const final = { ...recap, final: true, covered_to: recap.period_to };
  assert.equal(statusText(final, l), '1 Jan 2026 to 31 Dec 2026 · Full year');
});

test('swahili labels and host overrides', () => {
  assert.equal(recapLabels('sw').share, 'Shiriki');
  assert.equal(recapLabels('en', { share: 'Send' }).share, 'Send');
});

test('text colour keeps contrast and cards use solid brand colours', () => {
  assert.equal(textOn('#ffffff'), '#111111');
  assert.equal(textOn('#2C1C12'), '#ffffff');
  assert.deepEqual(cardColours({ primary: '#BB542F' }, 0), { bg: '#BB542F', fg: '#ffffff' });
  assert.equal(cardColours({ primary: 'not-a-colour' }, 0).bg, '#1f2937');
  assert.equal(cardColours({ primary: '#BB542F', secondary: '#2C1C12' }, 1).bg, '#2C1C12');
});

test('unusable cards are hidden and positions clamp', () => {
  assert.equal(visibleCards(recap).length, 1);
  assert.equal(visibleCards(null).length, 0);
  assert.equal(clampIndex(5, 3), 2);
  assert.equal(clampIndex(-1, 3), 0);
  assert.equal(clampIndex(2, 0), 0);
});

test('wrapText breaks on width and trims to the line limit', () => {
  const measure = (s: string) => s.length;
  assert.deepEqual(wrapText('one two three four', 9, measure), ['one two', 'three', 'four']);
  assert.deepEqual(wrapText('a b c d e', 1, measure, 2), ['a', 'b...']);
  assert.deepEqual(wrapText('supercalifragilistic', 5, measure), ['supercalifragilistic']);
});

test('file names are safe slugs', () => {
  assert.equal(cardFileName('The Urban Loft Café', 2026, 'top_items'), 'the-urban-loft-caf-2026-top-items.png');
  assert.equal(cardFileName('', 2026, ''), '2026.png');
});

test('the season promotes December of its own year and January of the year before', () => {
  assert.equal(recapSeasonYear(new Date(2026, 11, 1)), 2026);
  assert.equal(recapSeasonYear(new Date(2026, 11, 31)), 2026);
  assert.equal(recapSeasonYear(new Date(2027, 0, 31)), 2026);
  assert.equal(recapSeasonYear(new Date(2027, 1, 1)), null);
  assert.equal(recapSeasonYear(new Date(2026, 10, 30)), null);
});

test('teasers lead with plain figures and never take a top list', () => {
  const card = (kind: RecapCard['kind'], key: string) => ({ kind, key, source: 's', title: key, value: 1, display: '1' });
  const r = { ...recap, cards: [card('peak', 'best_month'), card('top_list', 'top'), card('stat', 'revenue'), card('growth', 'growth'), card('stat', 'orders')] };
  assert.deepEqual(teaserCards(r, 3).map((c) => c.key), ['revenue', 'growth', 'orders']);
  assert.deepEqual(teaserCards(r, 5).map((c) => c.key), ['revenue', 'growth', 'orders', 'best_month']);
  assert.equal(teaserCards(null).length, 0);
});

test('the change line reads naturally both ways', () => {
  assert.equal(recapLabels('en').change(12.5), '12.5% up on last year');
  assert.equal(recapLabels('en').change(-4), '4% down on last year');
});

test('a written flag reads back without a window, so private mode keeps it until reload', () => {
  const key = recapSeenKey('test-no-window', 2026);
  assert.equal(readFlag(key), false);
  writeFlag(key);
  assert.equal(readFlag(key), true);
  assert.doesNotThrow(() => subscribeRecapFlags(() => {})());
});

test('writing a flag tells this tab, another tab tells it through storage, unsubscribe stops both', () => {
  const store = new Map<string, string>();
  const fake = Object.assign(new EventTarget(), {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
  });
  const g = globalThis as { window?: unknown };
  g.window = fake;
  try {
    let calls = 0;
    const off = subscribeRecapFlags(() => calls++);
    const key = recapSeenKey('test-window', 2026);
    writeFlag(key);
    assert.equal(store.get(key), '1');
    assert.equal(calls, 1);
    fake.dispatchEvent(new Event('storage'));
    assert.equal(calls, 2);
    off();
    writeFlag(recapSeenKey('test-window', 2027));
    assert.equal(calls, 2);
  } finally {
    delete g.window;
  }
});

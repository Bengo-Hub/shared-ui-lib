import type { Recap, RecapCard, RecapTheme } from './types';

/** Interface words of the viewer, so a host can translate them. */
export interface RecapLabels {
  title: string;
  loading: string;
  yearSoFar: string;
  final: string;
  to: string;
  share: string;
  download: string;
  close: string;
  next: string;
  previous: string;
  pause: string;
  play: string;
  refresh: string;
  refreshing: string;
  retry: string;
  loadFailed: string;
  empty: string;
  open: string;
  ready: (label: string, year: number) => string;
  missing: (sources: string) => string;
  updated: (when: string) => string;
  /** The main action everywhere: opens the story. */
  playYear: string;
  /** The page and spotlight headline. */
  heroTitle: (year: number) => string;
  /** One line under the spotlight headline. */
  spotlightBody: string;
  notNow: string;
  /** The banner's link to the full page. */
  seeAll: string;
  /** Heading of the page's card list. */
  highlights: string;
  /** Nav badge while the season runs and the page has not been visited. */
  badgeNew: string;
  /** Change against last year on a growth tile, e.g. "12% up on last year". */
  change: (pct: number) => string;
  emptyTitle: (year: number) => string;
}

const EN: RecapLabels = {
  title: 'Year in Review',
  loading: 'Loading...',
  yearSoFar: 'Year so far',
  final: 'Full year',
  to: 'to',
  share: 'Share',
  download: 'Download',
  close: 'Close',
  next: 'Next',
  previous: 'Previous',
  pause: 'Pause',
  play: 'Play',
  refresh: 'Refresh',
  refreshing: 'Refreshing...',
  retry: 'Try again',
  loadFailed: 'The year in review could not be loaded.',
  empty: 'There is not enough activity for a year in review yet.',
  open: 'Open',
  ready: (label, year) => `Your ${year} ${label} is ready`,
  missing: (sources) => `Not included: ${sources}.`,
  updated: (when) => `Updated ${when}`,
  playYear: 'Play your year',
  heroTitle: (year) => `Your ${year} in review`,
  spotlightBody: 'Your year in numbers, card by card. Play it, then share the cards you like.',
  notNow: 'Not now',
  seeAll: 'See every highlight',
  highlights: 'Highlights',
  badgeNew: 'New',
  change: (pct) => `${Math.abs(pct)}% ${pct >= 0 ? 'up' : 'down'} on last year`,
  emptyTitle: (year) => `Your ${year} in review will show here`,
};

const SW: RecapLabels = {
  title: 'Muhtasari wa Mwaka',
  loading: 'Inapakia...',
  yearSoFar: 'Mwaka hadi sasa',
  final: 'Mwaka mzima',
  to: 'hadi',
  share: 'Shiriki',
  download: 'Pakua',
  close: 'Funga',
  next: 'Mbele',
  previous: 'Nyuma',
  pause: 'Simamisha',
  play: 'Endelea',
  refresh: 'Onyesha upya',
  refreshing: 'Inaonyesha upya...',
  retry: 'Jaribu tena',
  loadFailed: 'Muhtasari wa mwaka haukuweza kupakiwa.',
  empty: 'Bado hakuna shughuli za kutosha kwa muhtasari wa mwaka.',
  open: 'Fungua',
  ready: (label, year) => `${label} yako ya ${year} iko tayari`,
  missing: (sources) => `Haijajumuishwa: ${sources}.`,
  updated: (when) => `Imesasishwa ${when}`,
  playYear: 'Cheza mwaka wako',
  heroTitle: (year) => `Mwaka wako wa ${year}`,
  spotlightBody: 'Mwaka wako kwa namba, kadi moja baada ya nyingine. Icheze, kisha shiriki kadi unazopenda.',
  notNow: 'Baadaye',
  seeAll: 'Ona mambo yote muhimu',
  highlights: 'Mambo muhimu',
  badgeNew: 'Mpya',
  change: (pct) => `${pct >= 0 ? 'Juu' : 'Chini'} kwa ${Math.abs(pct)}% ukilinganisha na mwaka jana`,
  emptyTitle: (year) => `Mwaka wako wa ${year} utaonekana hapa`,
};

/** The viewer's words for a locale ("sw" or English), with any host overrides laid over. */
export function recapLabels(locale?: string, overrides?: Partial<RecapLabels>): RecapLabels {
  return { ...(locale === 'sw' ? SW : EN), ...(overrides ?? {}) };
}

/** "1 Jan 2026 to 24 Dec 2026", in the recap's own timezone. */
export function periodText(r: Pick<Recap, 'period_from' | 'covered_to' | 'timezone' | 'locale'>, labels: RecapLabels): string {
  const fmt = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(r.locale === 'sw' ? 'sw-KE' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: r.timezone || undefined,
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };
  // covered_to is exclusive at the very end of a final year; step back a second for the label.
  const end = new Date(new Date(r.covered_to).getTime() - 1000).toISOString();
  return `${fmt(r.period_from)} ${labels.to} ${fmt(end)}`;
}

/** The status line of a recap: its dates and whether the numbers can still change. */
export function statusText(r: Recap, labels: RecapLabels): string {
  return `${periodText(r, labels)} · ${r.final ? labels.final : labels.yearSoFar}`;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance of a hex colour (0 dark to 1 light); an unreadable value counts as dark. */
export function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white text, whichever reads better on the background. */
export function textOn(bg: string): '#111111' | '#ffffff' {
  const l = luminance(bg);
  const onWhite = 1.05 / (l + 0.05);
  const onBlack = (l + 0.05) / 0.05;
  return onBlack >= onWhite ? '#111111' : '#ffffff';
}

/** Solid background and text colours of the card at index (no gradients, per the UI policy). */
export function cardColours(theme: RecapTheme, index: number): { bg: string; fg: string } {
  const valid = (c?: string) => (c && hexToRgb(c) ? c : undefined);
  const primary = valid(theme.primary) ?? '#1f2937';
  const cycle = [primary, valid(theme.secondary) ?? '#141414', valid(theme.accent) ?? primary];
  const bg = cycle[((index % cycle.length) + cycle.length) % cycle.length];
  return { bg, fg: textOn(bg) };
}

/** The cards to show, in order, with anything unusable (no title and no value) left out. */
export function visibleCards(r: Recap | null | undefined): RecapCard[] {
  return (r?.cards ?? []).filter((c) => c && (c.title || c.display));
}

/** Clamp a story position into range. */
export function clampIndex(i: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(i, 0), count - 1);
}

/** Split text into lines no wider than maxWidth, using the given measure (canvas measureText). */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number, maxLines = 4): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (measure(next) <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:]?$/, '')}...`;
    return kept;
  }
  return lines;
}

/** A file name for an exported card: "urban-loft-2026-revenue.png". */
export function cardFileName(brandName: string, year: number, key: string): string {
  const slug = `${brandName}-${year}-${key}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'year-in-review'}.png`;
}

/** The dismiss key of the launcher banner for one year and one app. */
export function launcherDismissKey(appKey: string, year: number): string {
  return `recap-launcher-dismissed:${appKey}:${year}`;
}

/** Set once the one-time spotlight was shown for that app and year. */
export function spotlightSeenKey(appKey: string, year: number): string {
  return `recap-spotlight-seen:${appKey}:${year}`;
}

/** Set once the person opened the recap page or the story for that app and year. */
export function recapSeenKey(appKey: string, year: number): string {
  return `recap-seen:${appKey}:${year}`;
}

/**
 * The year a recap season promotes on this date, or null outside it. The default season is the
 * services' default (httpware recap: provisional from 1 December, launcher until 31 January):
 * December promotes its own year, January the year before.
 */
export function recapSeasonYear(now: Date = new Date(), untilMonth = 1, untilDay = 31): number | null {
  const m = now.getMonth() + 1;
  if (m === 12) return now.getFullYear();
  if (m < untilMonth || (m === untilMonth && now.getDate() <= untilDay)) return now.getFullYear() - 1;
  return null;
}

/**
 * Up to n cards for a teaser row: the plain figures first (stat, growth), then peaks and
 * milestones, never a top list (it needs room). Keeps the service's order within each group.
 */
export function teaserCards(r: Recap | null | undefined, n = 3): RecapCard[] {
  const cards = visibleCards(r).filter((c) => c.kind !== 'top_list' && c.display);
  const first = cards.filter((c) => c.kind === 'stat' || c.kind === 'growth');
  const rest = cards.filter((c) => c.kind !== 'stat' && c.kind !== 'growth');
  return [...first, ...rest].slice(0, n);
}

/** The window event writeFlag fires, so views already on screen (the nav badge) update in the same tab. */
export const RECAP_FLAG_EVENT = 'recap-flag';

// Flags written in this page's lifetime, so private mode still remembers them until reload.
const pageFlags = new Set<string>();

/** Reads a stored flag; private mode or no window reads as unset unless this page wrote it. */
export function readFlag(key: string): boolean {
  if (pageFlags.has(key)) return true;
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

/** Stores a flag and tells this tab's listeners; private mode forgets it on reload. */
export function writeFlag(key: string): void {
  pageFlags.add(key);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, '1');
  } catch {
    // private mode: the prompt may come back next visit
  }
  window.dispatchEvent(new CustomEvent(RECAP_FLAG_EVENT, { detail: key }));
}

/**
 * Calls listener when a recap flag changes: written in this tab (RECAP_FLAG_EVENT) or in
 * another tab (the storage event). Returns the unsubscribe; a no-op without a window.
 */
export function subscribeRecapFlags(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(RECAP_FLAG_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(RECAP_FLAG_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

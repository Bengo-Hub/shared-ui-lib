'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, Play, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import type { Recap, RecapBrand, RecapCard } from './types';
import {
  cardColours,
  periodText,
  recapLabels,
  recapSeenKey,
  teaserCards,
  visibleCards,
  writeFlag,
  type RecapLabels,
} from './recap-model';
import { RecapStory, type RecapStoryProps } from './recap-story';
import { RecapTeasers, RecapYearMark } from './recap-hero';

export interface RecapPanelProps {
  recap?: Recap | null;
  brand: RecapBrand;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Asks the service to compute the recap again (it queues; the button shows progress). */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Years the user can pick; the host loads the chosen year. */
  years?: number[];
  year?: number;
  onYearChange?: (year: number) => void;
  /** Display names of services for the "not included" note (e.g. { treasury: "Books" }). */
  sourceNames?: Record<string, string>;
  labels?: Partial<RecapLabels>;
  storyProps?: Partial<Pick<RecapStoryProps, 'autoAdvanceMs' | 'shareUrl' | 'onShareResult'>>;
  /** Same key as the app's RecapLauncher and nav badge: opening the page clears the "New" badge. */
  appKey?: string;
  className?: string;
}

const numberFmt = new Intl.NumberFormat('en-KE');

/** One highlight below the hero. The type of card decides what reads first. */
function RecapTile({ card, labels }: { card: RecapCard; labels: RecapLabels }) {
  if (card.kind === 'top_list' && card.items?.length) {
    return (
      <article className="rounded-xl border bg-card p-5 text-card-foreground sm:row-span-2">
        <h3 className="text-sm font-medium text-muted-foreground">{card.title}</h3>
        <ol className="mt-4 flex flex-col gap-3">
          {card.items.map((it, i) => (
            <li key={`${it.label}-${i}`} className="flex items-baseline gap-3">
              <span className="w-5 shrink-0 text-lg font-bold tabular-nums text-muted-foreground">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-base font-semibold">{it.label}</span>
              <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{numberFmt.format(it.value)}</span>
            </li>
          ))}
        </ol>
        {card.caption ? <p className="mt-4 text-sm text-muted-foreground">{card.caption}</p> : null}
      </article>
    );
  }
  // A peak or a milestone leads with what happened (the month, the item); a figure with the number.
  const leadsWithLabel = (card.kind === 'peak' || card.kind === 'milestone') && !!card.label;
  const pct = card.kind === 'growth' ? card.change_pct : undefined;
  return (
    <article className="flex flex-col rounded-xl border bg-card p-5 text-card-foreground">
      <h3 className="text-sm font-medium text-muted-foreground">{card.title}</h3>
      <p className="mt-2 break-words text-3xl font-bold leading-tight tabular-nums">{leadsWithLabel ? card.label : card.display}</p>
      {leadsWithLabel && card.display && card.value > 0 ? (
        <p className="mt-1 text-sm font-medium tabular-nums text-muted-foreground">{card.display}</p>
      ) : null}
      {typeof pct === 'number' ? (
        <p
          className={`mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
            pct >= 0 ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
          }`}
        >
          {pct >= 0 ? <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> : <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />}
          {labels.change(pct)}
        </p>
      ) : null}
      {card.caption ? <p className="mt-3 text-sm leading-snug text-muted-foreground">{card.caption}</p> : null}
    </article>
  );
}

/**
 * The Year in Review page. Read like an F: the headline and the main action on the first line
 * of a brand-coloured hero, the three headline figures on the second, then the rest of the
 * highlights in a column to scan down. Loading, error, empty and refresh states are built in;
 * hosts pass their query state in.
 */
export function RecapPanel({
  recap,
  brand,
  loading,
  error,
  onRetry,
  onRefresh,
  refreshing,
  years,
  year,
  onYearChange,
  sourceNames,
  labels: labelOverrides,
  storyProps,
  appKey,
  className,
}: RecapPanelProps) {
  const labels = useMemo(() => recapLabels(recap?.locale, labelOverrides), [recap?.locale, labelOverrides]);
  const [open, setOpen] = useState(false);
  const cards = visibleCards(recap);
  const teasers = teaserCards(recap, 3);
  const rest = cards.filter((c) => !teasers.includes(c));
  const shownYear = recap?.year ?? year ?? new Date().getFullYear();
  const { bg, fg } = cardColours(brand.theme, 0);
  const missing = (recap?.missing ?? [])
    .filter((m) => m.reason !== 'no_activity' || cards.length > 0)
    .map((m) => sourceNames?.[m.source] ?? m.source)
    .join(', ');
  const ready = !loading && !error && !!recap && cards.length > 0;

  useEffect(() => {
    if (appKey && ready) writeFlag(recapSeenKey(appKey, shownYear));
  }, [appKey, ready, shownYear]);

  const onBrand = { color: fg, borderColor: `${fg}55` };

  return (
    <section className={`flex flex-col gap-6 ${className ?? ''}`}>
      <div className="relative overflow-hidden rounded-2xl px-6 py-7 sm:px-9 sm:py-9" style={{ background: bg, color: fg }}>
        <RecapYearMark year={shownYear} fg={fg} className="-bottom-8 text-[8rem] sm:-bottom-12 sm:text-[13rem]" />
        <div className="relative flex flex-col gap-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-2xl">
              {brand.name ? <p className="text-sm font-medium opacity-80">{brand.name}</p> : null}
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{labels.heroTitle(shownYear)}</h1>
              {recap ? (
                <p className="mt-2 text-base opacity-85">
                  {recap.final ? labels.final : labels.yearSoFar}: {periodText(recap, labels)}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {years && years.length > 1 && onYearChange ? (
                <select
                  value={year ?? shownYear}
                  onChange={(e) => onYearChange(Number(e.target.value))}
                  className="h-9 rounded-md border bg-transparent px-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ ...onBrand, outlineColor: fg }}
                  aria-label="Year"
                >
                  {years.map((y) => (
                    <option key={y} value={y} style={{ color: '#111', background: '#fff' }}>
                      {y}
                    </option>
                  ))}
                </select>
              ) : null}
              {onRefresh ? (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={refreshing || loading}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
                  style={{ ...onBrand, outlineColor: fg }}
                >
                  {refreshing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
                  {refreshing ? labels.refreshing : labels.refresh}
                </button>
              ) : null}
            </div>
          </div>

          {loading ? (
            <p className="flex items-center gap-2 text-base opacity-85">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              {labels.loading}
            </p>
          ) : error ? (
            <div className="flex flex-wrap items-center gap-3" role="alert">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
              <span className="text-base">{labels.loadFailed}</span>
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="h-9 rounded-md border px-3 text-sm font-medium hover:opacity-80"
                  style={onBrand}
                >
                  {labels.retry}
                </button>
              ) : null}
            </div>
          ) : !ready ? (
            <div className="max-w-xl">
              <p className="text-lg font-semibold">{labels.emptyTitle(shownYear)}</p>
              <p className="mt-1 text-base opacity-85">{labels.empty}</p>
            </div>
          ) : (
            <>
              <RecapTeasers cards={teasers} fg={fg} />
              <div>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100"
                  style={{ background: fg, color: bg, outlineColor: fg }}
                >
                  <Play className="h-5 w-5" aria-hidden="true" fill="currentColor" />
                  {labels.playYear}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {ready && rest.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{labels.highlights}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((c) => (
              <RecapTile key={c.key} card={c} labels={labels} />
            ))}
          </div>
        </div>
      ) : null}

      {recap && ready ? (
        <p className="text-xs text-muted-foreground">
          {labels.updated(new Date(recap.computed_at).toLocaleString())}
          {missing ? ` ${labels.missing(missing)}` : ''}
        </p>
      ) : null}

      {open && recap ? <RecapStory recap={recap} brand={brand} onClose={() => setOpen(false)} labels={labelOverrides} {...storyProps} /> : null}
    </section>
  );
}

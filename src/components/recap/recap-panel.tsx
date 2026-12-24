'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, CalendarRange, Loader2, RefreshCw } from 'lucide-react';
import type { Recap, RecapBrand } from './types';
import { recapLabels, statusText, visibleCards, type RecapLabels } from './recap-model';
import { RecapStory, type RecapStoryProps } from './recap-story';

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
  className?: string;
}

/**
 * A page section for a year in review with loading, error, empty and refresh states, a year
 * picker and an Open button that shows the story. Hosts pass their own query state in.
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
  className,
}: RecapPanelProps) {
  const labels = useMemo(() => recapLabels(recap?.locale, labelOverrides), [recap?.locale, labelOverrides]);
  const [open, setOpen] = useState(false);
  const cards = visibleCards(recap);
  const missing = (recap?.missing ?? []).map((m) => sourceNames?.[m.source] ?? m.source).join(', ');

  return (
    <section className={`rounded-lg border bg-card p-4 text-card-foreground ${className ?? ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarRange className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-base font-semibold">
            {recap?.label ?? labels.title} {recap?.year ?? year ?? ''}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {years && years.length > 1 && onYearChange ? (
            <select
              value={year}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="h-9 rounded-md border bg-background px-2 text-sm"
              aria-label="Year"
            >
              {years.map((y) => (
                <option key={y} value={y}>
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
              className="inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-60"
            >
              {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {refreshing ? labels.refreshing : labels.refresh}
            </button>
          ) : null}
          {cards.length > 0 && recap ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {labels.open}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 text-sm">
        {loading ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {labels.loading}
          </p>
        ) : error ? (
          <div className="flex flex-wrap items-center gap-3 text-destructive" role="alert">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <span>{labels.loadFailed}</span>
            {onRetry ? (
              <button type="button" onClick={onRetry} className="rounded-md border px-3 py-1 text-foreground hover:bg-muted">
                {labels.retry}
              </button>
            ) : null}
          </div>
        ) : !recap || cards.length === 0 ? (
          <p className="text-muted-foreground">{labels.empty}</p>
        ) : (
          <div className="flex flex-col gap-1 text-muted-foreground">
            <span>{statusText(recap, labels)}</span>
            <span>{labels.updated(new Date(recap.computed_at).toLocaleString())}</span>
            {missing ? <span>{labels.missing(missing)}</span> : null}
          </div>
        )}
      </div>

      {open && recap ? <RecapStory recap={recap} brand={brand} onClose={() => setOpen(false)} labels={labelOverrides} {...storyProps} /> : null}
    </section>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarRange, X } from 'lucide-react';
import type { Recap, RecapBrand } from './types';
import { launcherDismissKey, recapLabels, visibleCards, type RecapLabels } from './recap-model';
import { RecapStory, type RecapStoryProps } from './recap-story';

export interface RecapLauncherProps {
  /** The recap of the year the service promotes now (its launcher year); null hides the banner. */
  recap?: Recap | null;
  brand: RecapBrand;
  /** Keeps the dismissal per app, e.g. "pos" or "inventory". */
  appKey: string;
  labels?: Partial<RecapLabels>;
  storyProps?: Partial<Pick<RecapStoryProps, 'autoAdvanceMs' | 'shareUrl' | 'onShareResult'>>;
  className?: string;
}

/**
 * A slim banner ("Your 2026 Year in Review is ready") that opens the story. The service
 * decides the season (it only returns a recap between its provisional day and launcher end);
 * the user can dismiss the banner for that year.
 */
export function RecapLauncher({ recap, brand, appKey, labels: labelOverrides, storyProps, className }: RecapLauncherProps) {
  const labels = useMemo(() => recapLabels(recap?.locale, labelOverrides), [recap?.locale, labelOverrides]);
  const [dismissed, setDismissed] = useState(true);
  const [open, setOpen] = useState(false);
  const year = recap?.year ?? 0;

  useEffect(() => {
    if (!year) return;
    try {
      setDismissed(window.localStorage.getItem(launcherDismissKey(appKey, year)) === '1');
    } catch {
      setDismissed(false);
    }
  }, [appKey, year]);

  if (!recap || visibleCards(recap).length === 0) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(launcherDismissKey(appKey, year), '1');
    } catch {
      // private mode: the banner simply comes back next visit
    }
  };

  return (
    <>
      {!dismissed ? (
        <div className={`flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm text-card-foreground ${className ?? ''}`}>
          <CalendarRange className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 font-medium">{labels.ready(recap.label, recap.year)}</span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:opacity-90"
          >
            {labels.open}
          </button>
          <button type="button" onClick={dismiss} aria-label={labels.close} className="rounded-md p-1 text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}
      {open ? <RecapStory recap={recap} brand={brand} onClose={() => setOpen(false)} labels={labelOverrides} {...storyProps} /> : null}
    </>
  );
}

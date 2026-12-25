'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Sparkles, X } from 'lucide-react';
import type { Recap, RecapBrand } from './types';
import {
  cardColours,
  launcherDismissKey,
  readFlag,
  recapLabels,
  recapSeenKey,
  spotlightSeenKey,
  teaserCards,
  visibleCards,
  writeFlag,
  type RecapLabels,
} from './recap-model';
import { RecapStory, type RecapStoryProps } from './recap-story';
import { RecapTeasers, RecapYearMark } from './recap-hero';

export interface RecapLauncherProps {
  /** The recap of the year the service promotes now (its launcher year); null hides everything. */
  recap?: Recap | null;
  brand: RecapBrand;
  /** Keeps the dismissal and the spotlight per app, e.g. "pos" or "treasury". */
  appKey: string;
  /** The app's Year in Review page; adds a "See every highlight" link. */
  href?: string;
  /**
   * Opens a one-time dialog the first time the person lands here in the season (default true).
   * Put the launcher on the app's home page only, so the dialog never interrupts a task.
   */
  spotlight?: boolean;
  /** Milliseconds before the spotlight opens, so the page paints first. Default 900. */
  spotlightDelayMs?: number;
  labels?: Partial<RecapLabels>;
  storyProps?: Partial<Pick<RecapStoryProps, 'autoAdvanceMs' | 'shareUrl' | 'onShareResult'>>;
  className?: string;
}

/**
 * The season's way in, for the top of an app's home page (the first line a person reads):
 * a brand-coloured banner with the year's headline figures and a Play button. Closing it
 * leaves a small chip in its place, so the recap is never more than one click away while the
 * season runs. The first visit in the season also opens a one-time spotlight dialog.
 */
export function RecapLauncher({
  recap,
  brand,
  appKey,
  href,
  spotlight = true,
  spotlightDelayMs = 900,
  labels: labelOverrides,
  storyProps,
  className,
}: RecapLauncherProps) {
  const labels = useMemo(() => recapLabels(recap?.locale, labelOverrides), [recap?.locale, labelOverrides]);
  // Unknown until the stored choice is read, so the first paint shows neither the chip nor a
  // banner the person already closed.
  const [collapsed, setCollapsed] = useState<boolean | null>(null);
  const [spot, setSpot] = useState(false);
  const [open, setOpen] = useState(false);
  const year = recap?.year ?? 0;
  const has = !!recap && visibleCards(recap).length > 0;

  useEffect(() => {
    if (!year || !has) return;
    setCollapsed(readFlag(launcherDismissKey(appKey, year)));
    if (!spotlight || readFlag(spotlightSeenKey(appKey, year)) || readFlag(recapSeenKey(appKey, year))) return;
    const t = window.setTimeout(() => setSpot(true), spotlightDelayMs);
    return () => window.clearTimeout(t);
  }, [appKey, year, has, spotlight, spotlightDelayMs]);

  if (!recap || !has) return null;
  const { bg, fg } = cardColours(brand.theme, 0);
  const teasers = teaserCards(recap, 3);

  const play = () => {
    writeFlag(recapSeenKey(appKey, year));
    writeFlag(spotlightSeenKey(appKey, year));
    setSpot(false);
    setOpen(true);
  };
  const closeSpotlight = () => {
    writeFlag(spotlightSeenKey(appKey, year));
    setSpot(false);
  };
  const collapse = () => {
    writeFlag(launcherDismissKey(appKey, year));
    setCollapsed(true);
  };

  return (
    <>
      {collapsed === null ? null : collapsed ? (
        <button
          type="button"
          onClick={play}
          className={`inline-flex h-9 w-fit items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${className ?? ''}`}
          style={{ background: bg, color: fg, outlineColor: bg }}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {labels.heroTitle(year)}
        </button>
      ) : (
        <section
          aria-label={labels.heroTitle(year)}
          className={`relative overflow-hidden rounded-2xl px-5 py-5 sm:px-7 sm:py-6 ${className ?? ''}`}
          style={{ background: bg, color: fg }}
        >
          <RecapYearMark year={year} fg={fg} className="-bottom-5 text-[6rem] sm:-bottom-8 sm:text-[9rem]" />
          <button
            type="button"
            onClick={collapse}
            aria-label={labels.close}
            className="absolute right-3 top-3 rounded-md p-1.5 hover:opacity-70 focus-visible:outline focus-visible:outline-2"
            style={{ color: fg, outlineColor: fg }}
          >
            <X className="h-4 w-4" />
          </button>
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10">
            <div className="min-w-0 lg:w-80 lg:shrink-0">
              <p className="text-xl font-bold leading-tight sm:text-2xl">{labels.ready(recap.label, year)}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={play}
                  className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ background: fg, color: bg, outlineColor: fg }}
                >
                  <Play className="h-4 w-4" aria-hidden="true" fill="currentColor" />
                  {labels.playYear}
                </button>
                {href ? (
                  <a href={href} className="text-sm font-medium underline underline-offset-4 hover:opacity-80" style={{ color: fg }}>
                    {labels.seeAll}
                  </a>
                ) : null}
              </div>
            </div>
            <div className="min-w-0 flex-1 pr-6">
              <RecapTeasers cards={teasers} fg={fg} size="sm" />
            </div>
          </div>
        </section>
      )}

      {spot ? <RecapSpotlight recap={recap} brand={brand} labels={labels} onPlay={play} onClose={closeSpotlight} /> : null}
      {open ? <RecapStory recap={recap} brand={brand} onClose={() => setOpen(false)} labels={labelOverrides} {...storyProps} /> : null}
    </>
  );
}

export interface RecapSpotlightProps {
  recap: Recap;
  brand: RecapBrand;
  labels: RecapLabels;
  onPlay: () => void;
  onClose: () => void;
}

/**
 * The one-time "your year is ready" dialog: full screen on a phone, centred over a dimmed page
 * on a desktop. Escape or "Not now" closes it; RecapLauncher shows it once per app and year.
 */
export function RecapSpotlight({ recap, brand, labels, onPlay, onClose }: RecapSpotlightProps) {
  const playRef = useRef<HTMLButtonElement>(null);
  // The latest onClose, so a parent re-render neither re-binds Escape nor pulls focus back.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const { bg, fg } = cardColours(brand.theme, 0);

  useEffect(() => {
    playRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/60 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recap-spotlight-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full flex-col justify-end overflow-hidden px-7 pb-8 pt-16 sm:max-w-lg sm:rounded-3xl sm:pt-10 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95"
        style={{ background: bg, color: fg }}
      >
        <RecapYearMark year={recap.year} fg={fg} className="-top-6 text-[10rem] sm:-top-10 sm:text-[11rem]" />
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className="absolute right-4 top-4 rounded-md p-1.5 hover:opacity-70 focus-visible:outline focus-visible:outline-2"
          style={{ color: fg, outlineColor: fg }}
        >
          <X className="h-5 w-5" />
        </button>
        <div className="relative mt-auto flex flex-col gap-6 sm:mt-24">
          <div>
            {brand.name ? <p className="text-sm font-medium opacity-80">{brand.name}</p> : null}
            <h2 id="recap-spotlight-title" className="mt-1 text-3xl font-bold leading-tight tracking-tight">
              {labels.ready(recap.label, recap.year)}
            </h2>
            <p className="mt-2 text-base opacity-85">{labels.spotlightBody}</p>
          </div>
          <RecapTeasers cards={teaserCards(recap, 3)} fg={fg} size="sm" />
          <div className="flex flex-wrap items-center gap-3">
            <button
              ref={playRef}
              type="button"
              onClick={onPlay}
              className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ background: fg, color: bg, outlineColor: fg }}
            >
              <Play className="h-5 w-5" aria-hidden="true" fill="currentColor" />
              {labels.playYear}
            </button>
            <button type="button" onClick={onClose} className="h-12 px-3 text-base font-medium hover:opacity-80" style={{ color: fg }}>
              {labels.notNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

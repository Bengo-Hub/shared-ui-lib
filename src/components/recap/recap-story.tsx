'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Pause, Play, Share2, X } from 'lucide-react';
import type { Recap, RecapBrand } from './types';
import { cardColours, cardFileName, clampIndex, recapLabels, statusText, visibleCards, type RecapLabels } from './recap-model';
import { renderRecapCardPng } from './recap-canvas';
import { shareRecapImage, type RecapShareResult } from './recap-share';
import { RecapCardFace } from './recap-card-face';

export interface RecapStoryProps {
  recap: Recap;
  brand: RecapBrand;
  /** Show as a full-screen dialog (default) or inline in the page (public recap pages). */
  inline?: boolean;
  /** Called when the dialog closes (Escape, the close button). */
  onClose?: () => void;
  /** Milliseconds per card while playing; 0 never advances on its own. Default 6000. */
  autoAdvanceMs?: number;
  startIndex?: number;
  labels?: Partial<RecapLabels>;
  /** Link added to the share sheet next to the image (a public recap page). */
  shareUrl?: string;
  onShareResult?: (result: RecapShareResult, cardKey: string) => void;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A year in review as a story: one card at a time, tap or arrow keys to move, swipe on phones,
 * and a Share button that turns the card into an image for WhatsApp Status or Instagram.
 * With reduced motion it never advances on its own.
 */
export function RecapStory({
  recap,
  brand,
  inline = false,
  onClose,
  autoAdvanceMs = 6000,
  startIndex = 0,
  labels: labelOverrides,
  shareUrl,
  onShareResult,
}: RecapStoryProps) {
  const labels = useMemo(() => recapLabels(recap.locale, labelOverrides), [recap.locale, labelOverrides]);
  const cards = useMemo(() => visibleCards(recap), [recap]);
  const [index, setIndex] = useState(() => clampIndex(startIndex, cards.length));
  const [paused, setPaused] = useState(() => prefersReducedMotion() || autoAdvanceMs <= 0);
  const [sharing, setSharing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((delta: number) => setIndex((i) => clampIndex(i + delta, cards.length)), [cards.length]);

  useEffect(() => {
    setIndex((i) => clampIndex(i, cards.length));
  }, [cards.length]);

  useEffect(() => {
    if (paused || autoAdvanceMs <= 0 || index >= cards.length - 1) return;
    const t = setTimeout(() => go(1), autoAdvanceMs);
    return () => clearTimeout(t);
  }, [paused, autoAdvanceMs, index, cards.length, go]);

  useEffect(() => {
    rootRef.current?.focus();
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Escape' && !inline) onClose?.();
    else if (e.key === ' ') {
      e.preventDefault();
      setPaused((p) => !p);
    } else return;
    e.stopPropagation();
  };

  const share = async () => {
    const card = cards[index];
    if (!card || sharing) return;
    setSharing(true);
    setPaused(true);
    try {
      const blob = await renderRecapCardPng(recap, card, index, brand, labels);
      const result: RecapShareResult = blob
        ? await shareRecapImage(blob, cardFileName(brand.name, recap.year, card.key), {
            title: `${brand.name} ${recap.label} ${recap.year}`,
            text: card.caption,
            url: shareUrl,
          })
        : 'failed';
      onShareResult?.(result, card.key);
    } finally {
      setSharing(false);
    }
  };

  if (cards.length === 0) {
    return <p className="p-6 text-sm text-muted-foreground">{labels.empty}</p>;
  }
  const card = cards[index];
  const { bg, fg } = cardColours(brand.theme, index);

  const body = (
    <div
      ref={rootRef}
      tabIndex={-1}
      onKeyDown={onKey}
      onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start != null && end != null && Math.abs(end - start) > 50) go(end < start ? 1 : -1);
      }}
      className="relative flex aspect-[9/16] w-full max-w-[min(92vw,calc(88vh*9/16))] flex-col overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white"
      style={{ backgroundColor: bg, color: fg }}
      aria-roledescription="story"
      aria-label={`${brand.name} ${recap.label} ${recap.year}`}
    >
      <div className="flex gap-1 px-4 pt-4" aria-hidden="true">
        {cards.map((c, i) => (
          <span key={`${c.source}-${c.key}-${i}`} className="h-1 flex-1 rounded-full" style={{ backgroundColor: fg, opacity: i <= index ? 0.9 : 0.3 }} />
        ))}
      </div>
      <button type="button" aria-label={labels.previous} className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-default" onClick={() => go(-1)} />
      <button type="button" aria-label={labels.next} className="absolute inset-y-0 right-0 z-10 w-2/3 cursor-default" onClick={() => go(1)} />
      <div className="relative flex-1" aria-live="polite">
        <RecapCardFace recap={recap} card={card} brand={brand} />
      </div>
      <div className="relative z-20 flex items-center justify-between gap-2 px-4 pb-4 text-xs">
        <span className="opacity-80">{statusText(recap, labels)}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => go(-1)} aria-label={labels.previous} className="rounded-full p-2 hover:bg-black/10 focus-visible:outline focus-visible:outline-2">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? labels.play : labels.pause} className="rounded-full p-2 hover:bg-black/10 focus-visible:outline focus-visible:outline-2">
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => go(1)} aria-label={labels.next} className="rounded-full p-2 hover:bg-black/10 focus-visible:outline focus-visible:outline-2">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={share} disabled={sharing} className="ml-1 inline-flex items-center gap-1 rounded-full px-3 py-2 font-medium focus-visible:outline focus-visible:outline-2 disabled:opacity-60" style={{ backgroundColor: fg, color: bg }}>
            {sharing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
            {labels.share}
          </button>
        </div>
      </div>
    </div>
  );

  if (inline) return <div className="flex w-full justify-center">{body}</div>;

  return (
    <div role="dialog" aria-modal="true" aria-label={`${recap.label} ${recap.year}`} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3">
      <button type="button" onClick={onClose} aria-label={labels.close} className="absolute right-3 top-3 z-30 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
        <X className="h-5 w-5" />
      </button>
      {body}
    </div>
  );
}

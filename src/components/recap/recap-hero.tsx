'use client';

import type { RecapCard } from './types';

/**
 * The year set very large at the right edge of a brand surface, cropped by it. It is the one
 * bold element of the recap surfaces; everything around it stays quiet. Decorative only.
 */
export function RecapYearMark({ year, fg, className }: { year: number; fg: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -right-4 select-none font-black leading-none tracking-tighter tabular-nums ${className ?? ''}`}
      style={{ color: fg, opacity: 0.14 }}
    >
      {year}
    </span>
  );
}

/**
 * A row of headline figures on a brand surface: the number large, what it counts small under it.
 * Used by the page hero, the dashboard banner and the spotlight, so the first numbers a person
 * sees are always the same ones.
 */
export function RecapTeasers({ cards, fg, size = 'md' }: { cards: RecapCard[]; fg: string; size?: 'sm' | 'md' }) {
  if (cards.length === 0) return null;
  const value = size === 'sm' ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl';
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3">
      {cards.map((c) => (
        <div key={c.key} className="min-w-0">
          <dt className="sr-only">{c.title}</dt>
          <dd className={`${value} truncate font-bold leading-tight tabular-nums`} style={{ color: fg }}>
            {c.display}
          </dd>
          <dd className="truncate text-sm" style={{ color: fg, opacity: 0.8 }}>
            {c.kind === 'peak' && c.label ? `${c.title}: ${c.label}` : c.title}
          </dd>
        </div>
      ))}
    </dl>
  );
}

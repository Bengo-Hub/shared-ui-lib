'use client';

import type { Recap, RecapBrand, RecapCard } from './types';

const numberFmt = new Intl.NumberFormat('en-KE');

/** The on-screen face of one recap card; the exported image mirrors this layout. */
export function RecapCardFace({ recap, card, brand }: { recap: Recap; card: RecapCard; brand: RecapBrand }) {
  const longValue = card.display.length > 12;
  return (
    <div className="flex h-full flex-col px-6 pb-4 pt-6">
      <div className="flex items-center gap-3">
        {brand.logoUrl ? <img src={brand.logoUrl} alt="" className="h-9 w-auto max-w-[40%] object-contain" /> : null}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{brand.name}</p>
          <p className="text-xs opacity-80">
            {recap.label} {recap.year}
          </p>
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-3 pb-6">
        <h2 className="text-2xl font-semibold leading-tight">{card.title}</h2>
        {card.kind === 'top_list' && card.items?.length ? (
          <ol className="flex flex-col gap-2">
            {card.items.map((it, i) => (
              <li key={`${it.label}-${i}`} className="flex items-baseline gap-3">
                <span className="w-6 text-2xl font-bold tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-lg font-semibold">{it.label}</span>
                <span className="text-sm tabular-nums opacity-80">{numberFmt.format(it.value)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <p className={`${longValue ? 'text-4xl' : 'text-6xl'} font-extrabold leading-none tabular-nums break-words`}>{card.display}</p>
            {card.label && card.kind !== 'stat' ? <p className="text-xl font-semibold">{card.label}</p> : null}
          </>
        )}
        {card.caption ? <p className="text-base leading-snug opacity-90">{card.caption}</p> : null}
      </div>
    </div>
  );
}

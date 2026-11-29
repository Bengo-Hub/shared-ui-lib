'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { brandInitials } from '../navigation/app-sidebar-model';

/**
 * Logo slots, each a fixed height. Width follows the image up to `maxWidth`, so a wide wordmark
 * never overflows and a tall mark never shrinks to nothing.
 *  - "sidebar": 48px high (AppSidebar header, logo only: the app's top nav already names it;
 *    owner, 29 November 2026)
 *  - "topnav":  32px high (app top bars and headers)
 *  - "mark":    32px square (collapsed rail, avatars, tight spots)
 */
export type TenantLogoSize = 'sidebar' | 'topnav' | 'mark';

export interface TenantLogoProps {
  /** Tenant name: the image's alt text, the wordmark text and the source of the fallback initials. */
  name: string;
  logoUrl?: string | null;
  /** Reverse logo for dark mode (shown under `.dark`). Falls back to `logoUrl` when missing or broken. */
  darkLogoUrl?: string | null;
  /** Square mark used by the "mark" size when `logoUrl` is a wide wordmark. */
  iconUrl?: string | null;
  size?: TenantLogoSize;
  /**
   * Show the name beside the image. "auto" (default) shows it only when the logo is roughly square
   * (a mark that does not spell the name) or when there is no logo at all. `true`/`false` force it.
   */
  showName?: 'auto' | boolean;
  /** Small pill after the name/logo, e.g. "Staff". */
  badge?: string;
  /** Width cap for the image: px, or a CSS length such as "100%" to fill the slot (default 180px). */
  maxWidth?: number | string;
  /** Eager-load the image (above-the-fold headers). */
  priority?: boolean;
  className?: string;
  nameClassName?: string;
}

const HEIGHT: Record<TenantLogoSize, string> = {
  sidebar: 'h-12',
  topnav: 'h-8',
  mark: 'h-8',
};
const TILE: Record<TenantLogoSize, string> = {
  sidebar: 'h-12 w-12 rounded-xl text-base',
  topnav: 'h-8 w-8 rounded-lg text-xs',
  mark: 'h-8 w-8 rounded-lg text-xs',
};
const NAME: Record<TenantLogoSize, string> = {
  sidebar: 'text-base',
  topnav: 'text-sm',
  mark: 'text-sm',
};

/** Width/height ratio at or below which a logo counts as a square mark. */
const SQUARE_RATIO = 1.3;

/**
 * TenantLogo: one consistent way to show a tenant's logo in every app header, sidebar and top nav.
 * Plain `<img>` (no image optimiser, works anywhere), fixed height per slot, `w-auto` with a
 * max width and `object-contain`; an optional reverse file for dark mode; the tenant's initials on
 * a primary-colour tile when the logo is missing or fails to load.
 */
export function TenantLogo({
  name,
  logoUrl,
  darkLogoUrl,
  iconUrl,
  size = 'sidebar',
  showName = 'auto',
  badge,
  maxWidth = 180,
  priority = false,
  className = '',
  nameClassName = '',
}: TenantLogoProps) {
  const [lightFailed, setLightFailed] = useState(false);
  const [darkFailed, setDarkFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  useEffect(() => {
    setLightFailed(false);
    setRatio(null);
  }, [logoUrl]);
  useEffect(() => setDarkFailed(false), [darkLogoUrl]);
  useEffect(() => setIconFailed(false), [iconUrl]);

  const isMark = size === 'mark';
  const light = !lightFailed && logoUrl ? logoUrl : null;
  const dark = !darkFailed && darkLogoUrl ? darkLogoUrl : null;
  const icon = !iconFailed && iconUrl ? iconUrl : null;
  const loading = priority ? 'eager' : 'lazy';

  let image: ReactNode;
  let hasImage = true;
  if (isMark && icon) {
    image = <img src={icon} alt={name} width={32} height={32} loading={loading} decoding="async" onError={() => setIconFailed(true)} className="h-8 w-8 shrink-0 rounded-lg object-contain" />;
  } else if (light) {
    const imgClass = isMark ? 'h-8 w-8 shrink-0 rounded-lg object-contain' : `${HEIGHT[size]} w-auto shrink-0 object-contain object-left`;
    const style: CSSProperties | undefined = isMark ? undefined : { maxWidth };
    const lightImg = (
      <img
        src={light}
        alt={name}
        loading={loading}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        onError={() => setLightFailed(true)}
        onLoad={(e) => {
          const el = e.currentTarget;
          if (el.naturalHeight > 0) setRatio(el.naturalWidth / el.naturalHeight);
        }}
        style={style}
        className={dark ? `${imgClass} dark:hidden` : imgClass}
      />
    );
    image = dark ? (
      <>
        {lightImg}
        <img src={dark} alt={name} loading={loading} decoding="async" onError={() => setDarkFailed(true)} style={style} className={`${imgClass} hidden dark:block`} />
      </>
    ) : (
      lightImg
    );
  } else {
    hasImage = false;
    const initials = brandInitials(name);
    image = (
      <span aria-hidden="true" className={`grid shrink-0 place-items-center bg-primary font-bold text-primary-foreground shadow-sm ${TILE[size]}`}>
        {initials || '•'}
      </span>
    );
  }

  const nameVisible =
    !isMark && !!name && (showName === true || (showName === 'auto' && (!hasImage || (ratio !== null && ratio <= SQUARE_RATIO))));

  return (
    <span className={`inline-flex min-w-0 items-center gap-3 ${className}`}>
      {image}
      {nameVisible && (
        <span className={`min-w-0 truncate font-bold tracking-tight text-foreground ${NAME[size]} ${nameClassName}`}>{name}</span>
      )}
      {!hasImage && !nameVisible && name && <span className="sr-only">{name}</span>}
      {badge && !isMark && (
        <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
          {badge}
        </span>
      )}
    </span>
  );
}

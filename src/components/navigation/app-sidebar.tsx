'use client';

import { useCallback, useEffect, useId, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode } from 'react';
import { TenantLogo } from '../branding/tenant-logo';
import {
  isExternalHref,
  isSidebarItemActive,
  sidebarBadgeText,
  sidebarUserInitial,
  visibleSidebarGroups,
  type SidebarItemShape,
} from './app-sidebar-model';
import { ThemeToggleButton } from './theme-toggle';

/* ------------------------------------------------------------------ */
/* Public types                                                        */
/* ------------------------------------------------------------------ */

export type AppSidebarIcon = ComponentType<{ className?: string }>;

export interface AppSidebarItem extends SidebarItemShape {
  /** Stable React key; defaults to `href`. */
  key?: string;
  label: string;
  href: string;
  icon?: AppSidebarIcon;
  /** Count (0 hides it, past 99 shows "99+") or short text such as "New". */
  badge?: number | string;
  /** Not built yet: shown greyed with a "Soon" chip and not clickable. */
  soon?: boolean;
  /**
   * Subscription feature code. When set and the sidebar has `renderFeatureLock`, the item is
   * wrapped by it, so the shared FeatureLock (badge mode) shows the tier chip and opens the upgrade
   * dialog. The item always renders ("show, don't hide").
   */
  feature?: string;
  /** Tooltip text; defaults to `label`. */
  title?: string;
  /** Force new-tab behaviour; absolute http(s) hrefs get it automatically. */
  external?: boolean;
}

export interface AppSidebarGroup {
  /** Stable React key; defaults to the label or the index. */
  key?: string;
  /** Section heading ("Overview", "Money", "Settings"). Leave out for an unlabelled block. */
  label?: string;
  items: AppSidebarItem[];
  /** Labelled groups fold open and shut by default; set false to keep this one always open. */
  collapsible?: boolean;
  /** Initial state of a collapsible group (default open). A group holding the active page always opens. */
  defaultOpen?: boolean;
  hidden?: boolean;
}

export interface AppSidebarBrand {
  /** Tenant name, shown as the wordmark beside the logo. */
  name: string;
  logoUrl?: string | null;
  /** Reverse logo for dark mode; falls back to `logoUrl`. */
  darkLogoUrl?: string | null;
  /** Square mark for the collapsed rail when `logoUrl` is a wide wordmark. */
  iconUrl?: string | null;
  /**
   * @deprecated The sidebar header shows the logo only since v0.1.161 (the top nav names the app),
   * so this no longer changes anything. Kept so existing callers compile.
   */
  logoVariant?: 'mark' | 'wordmark';
  /** Small role pill after the name, e.g. "Staff" or "Admin". */
  badge?: string;
  /** Makes the brand block a link (usually the app's home). */
  href?: string;
}

export interface AppSidebarUser {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  /** Optional third line, e.g. the role. */
  subtitle?: string | null;
}

export interface AppSidebarLabels {
  navigation: string;
  signedInAs: string;
  signOut: string;
  soon: string;
  collapse: string;
  expand: string;
  closeMenu: string;
  darkMode: string;
}

export type AppSidebarLinkComponent = ComponentType<{
  href: string;
  className?: string;
  title?: string;
  onClick?: () => void;
  'aria-current'?: 'page' | undefined;
  'aria-label'?: string;
  children: ReactNode;
}>;

export interface AppSidebarProps {
  groups: AppSidebarGroup[];
  brand: AppSidebarBrand;
  user?: AppSidebarUser | null;
  /** Shows the Sign out button when given. */
  onSignOut?: () => void;
  /** Rendered between the brand and the menu (e.g. an outlet or workspace switcher). */
  headerExtra?: ReactNode;
  /** Rendered above the account card (e.g. a plan chip or help link). Hidden in the collapsed rail. */
  footerExtra?: ReactNode;
  /** Current path, e.g. Next's `usePathname()`. Needed for the default active rule. */
  pathname?: string | null;
  /** Override the active rule for every item. */
  isActive?: (item: AppSidebarItem, pathname: string | null | undefined) => boolean;
  /** Permission check for items carrying `permission`; leave out when the app filters itself. */
  can?: (permission: string) => boolean;
  /**
   * Wraps items carrying `feature`. Pass the shared lock from the app, imported from
   * `@bengo-hub/shared-ui-lib/subscription` so it reads the app's own SubscriptionProvider:
   * `(feature, node) => <FeatureLock feature={feature} mode="badge">{node}</FeatureLock>`.
   */
  renderFeatureLock?: (feature: string, node: ReactNode, item: AppSidebarItem) => ReactNode;
  /** Router link, e.g. Next's `Link`. Defaults to a plain `<a>`. */
  LinkComponent?: AppSidebarLinkComponent;
  /** Desktop icon rail (controlled). */
  collapsed?: boolean;
  /** Desktop icon rail starting state when uncontrolled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the desktop collapse button. Defaults to true. */
  collapsible?: boolean;
  /** Phone/tablet drawer state (below 1024px). */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  /**
   * Dark-mode button in the account card. Leave out for the built-in toggle (drives the `dark`
   * class on `<html>`), pass `{ isDark, onToggle }` to wire the app's theme source, or `false` to
   * hide it.
   */
  theme?: { isDark?: boolean; onToggle?: () => void } | false;
  /** Shows placeholder rows while the app is still resolving permissions or modules. */
  loading?: boolean;
  /** "solid" (default) fills the active item with the tenant primary colour; "soft" tints it. */
  activeVariant?: 'solid' | 'soft';
  labels?: Partial<AppSidebarLabels>;
  /** Element id, for an outside menu button's `aria-controls`. */
  id?: string;
  className?: string;
}

const DEFAULT_LABELS: AppSidebarLabels = {
  navigation: 'Main navigation',
  signedInAs: 'Signed in as',
  signOut: 'Sign out',
  soon: 'Soon',
  collapse: 'Collapse sidebar',
  expand: 'Expand sidebar',
  closeMenu: 'Close menu',
  darkMode: 'Dark mode',
};

const DefaultLink: AppSidebarLinkComponent = ({ href, children, ...rest }) => (
  <a href={href} {...rest}>
    {children}
  </a>
);

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card';

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/* ------------------------------------------------------------------ */
/* AppSidebar                                                          */
/* ------------------------------------------------------------------ */

/**
 * AppSidebar: the one app sidebar for every Codevertex UI.
 *
 * Grouping follows treasury-ui and pos-ui (labelled, foldable sections; badges; "show, don't
 * hide" feature locks); the header and account card follow the hadia-ui staff console (tenant
 * logo with name wordmark and role pill; avatar, "Signed in as", dark mode and Sign out).
 *
 * From 1024px it sits in the page flow (sticky, full height) and can fold to a 72px icon rail;
 * below that it is a slide-in drawer driven by `mobileOpen`. Colours come from theme tokens
 * (`primary`, `card`, `border`, `muted`, `accent`), so the tenant colour set by
 * TenantBrandingProvider and the app's dark mode both apply without extra wiring. It renders only
 * what the app passes plus the brand; it fetches nothing.
 */
export function AppSidebar({
  groups,
  brand,
  user,
  onSignOut,
  headerExtra,
  footerExtra,
  pathname,
  isActive,
  can,
  renderFeatureLock,
  LinkComponent = DefaultLink,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  mobileOpen = false,
  onMobileOpenChange,
  theme,
  loading = false,
  activeVariant = 'solid',
  labels: labelOverrides,
  id,
  className = '',
}: AppSidebarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const autoId = useId();
  const sidebarId = id ?? `app-sidebar-${autoId.replace(/:/g, '')}`;

  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed);
  const isControlled = collapsedProp !== undefined;
  const rail = isControlled ? !!collapsedProp : ownCollapsed;
  const showCollapseButton = collapsible && (!isControlled || !!onCollapsedChange);
  const toggleRail = () => {
    const next = !rail;
    if (!isControlled) setOwnCollapsed(next);
    onCollapsedChange?.(next);
  };

  const closeDrawer = useCallback(() => onMobileOpenChange?.(false), [onMobileOpenChange]);

  // Drawer focus: move into the drawer on open, hand focus back to the opener on close.
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1024px)').matches) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus?.();
      openerRef.current = null;
    };
  }, [mobileOpen]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape' && mobileOpen) {
      e.stopPropagation();
      closeDrawer();
    }
  };

  const visible = visibleSidebarGroups(groups, can);
  const activeOf = (item: AppSidebarItem) => (isActive ? isActive(item, pathname) : isSidebarItemActive(item, pathname));

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={closeDrawer} aria-hidden="true" />
      )}
      <aside
        id={sidebarId}
        aria-label={brand.name || labels.navigation}
        onKeyDown={onKeyDown}
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground',
          'transition-[transform,visibility,width] duration-300 ease-out motion-reduce:transition-none',
          'lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:max-w-none lg:translate-x-0 lg:visible',
          mobileOpen ? 'translate-x-0 visible shadow-2xl lg:shadow-none' : '-translate-x-full invisible',
          rail ? 'lg:w-[4.5rem]' : 'lg:w-64',
          className,
        )}
      >
        {/* Brand */}
        <div className={cx('flex h-[4.5rem] shrink-0 items-center gap-2 border-b border-border px-4', rail && 'lg:justify-center lg:px-2')}>
          <BrandBlock brand={brand} rail={rail} LinkComponent={LinkComponent} onNavigate={closeDrawer} />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label={labels.closeMenu}
            className={cx('ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-accent-foreground lg:hidden', FOCUS_RING)}
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {headerExtra && <div className={cx('shrink-0 border-b border-border px-3 py-3', rail && 'lg:hidden')}>{headerExtra}</div>}

        {/* Menu */}
        <nav aria-label={labels.navigation} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]">
          {loading ? (
            <ul className="grid gap-1" aria-busy="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="h-11 animate-pulse rounded-xl bg-muted" aria-hidden="true" />
              ))}
            </ul>
          ) : (
            <div className="grid gap-4">
              {visible.map((group, index) => (
                <GroupSection
                  key={group.key ?? group.label ?? `group-${index}`}
                  group={group}
                  index={index}
                  rail={rail}
                  idPrefix={sidebarId}
                  activeOf={activeOf}
                  activeVariant={activeVariant}
                  labels={labels}
                  LinkComponent={LinkComponent}
                  renderFeatureLock={renderFeatureLock}
                  onNavigate={closeDrawer}
                />
              ))}
            </div>
          )}
        </nav>

        {showCollapseButton && (
          <div className="hidden shrink-0 px-3 pb-2 lg:block">
            <button
              type="button"
              onClick={toggleRail}
              aria-expanded={!rail}
              aria-controls={sidebarId}
              aria-label={rail ? labels.expand : labels.collapse}
              title={rail ? labels.expand : labels.collapse}
              className={cx(
                'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                rail && 'justify-center px-0',
                FOCUS_RING,
              )}
            >
              <ChevronsIcon className={cx('h-4 w-4 shrink-0 transition-transform', rail && 'rotate-180')} />
              {!rail && <span className="truncate">{labels.collapse}</span>}
            </button>
          </div>
        )}

        {/* Account card */}
        <AccountCard
          user={user}
          rail={rail}
          onSignOut={onSignOut}
          theme={theme}
          footerExtra={footerExtra}
          labels={labels}
        />
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

function BrandBlock({
  brand,
  rail,
  LinkComponent,
  onNavigate,
}: {
  brand: AppSidebarBrand;
  rail: boolean;
  LinkComponent: AppSidebarLinkComponent;
  onNavigate: () => void;
}) {
  // Logo only, never the name (owner, 29 November 2026): the app's top nav already says
  // "Hadia Treasury", and text beside the logo crowded it. A tenant without a logo gets its
  // initials tile, with the name kept for screen readers.
  const content = (
    <>
      {/* Full logo: 48px high, as wide as the header allows; the collapsed rail swaps in a 32px mark. */}
      <span className={cx('flex min-w-0 flex-1', rail && 'lg:hidden')}>
        <TenantLogo
          size="sidebar"
          name={brand.name}
          logoUrl={brand.logoUrl}
          darkLogoUrl={brand.darkLogoUrl}
          showName={false}
          maxWidth="100%"
          className="w-full"
          priority
        />
      </span>
      {rail && (
        <span className="hidden lg:inline-flex">
          <TenantLogo size="mark" name={brand.name} logoUrl={brand.logoUrl} darkLogoUrl={brand.darkLogoUrl} iconUrl={brand.iconUrl} />
        </span>
      )}
      {brand.badge && <RoleBadge text={brand.badge} rail={rail} />}
    </>
  );

  const wrapClass = cx('flex min-w-0 flex-1 items-center gap-3 rounded-xl', rail && 'lg:justify-center');
  if (brand.href) {
    return (
      <LinkComponent href={brand.href} onClick={onNavigate} title={brand.name} aria-label={brand.name} className={cx(wrapClass, 'min-h-11', FOCUS_RING)}>
        {content}
      </LinkComponent>
    );
  }
  return <div className={wrapClass}>{content}</div>;
}

function RoleBadge({ text, rail }: { text: string; rail: boolean }) {
  return (
    <span
      className={cx(
        'shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground',
        rail && 'lg:hidden',
      )}
    >
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Groups and items                                                    */
/* ------------------------------------------------------------------ */

interface GroupSectionProps {
  group: AppSidebarGroup;
  index: number;
  rail: boolean;
  idPrefix: string;
  activeOf: (item: AppSidebarItem) => boolean;
  activeVariant: 'solid' | 'soft';
  labels: AppSidebarLabels;
  LinkComponent: AppSidebarLinkComponent;
  renderFeatureLock?: AppSidebarProps['renderFeatureLock'];
  onNavigate: () => void;
}

/** Opens when it comes to hold the active page; manual toggles are kept otherwise. */
function useAutoExpand(active: boolean, defaultOpen: boolean) {
  const [open, setOpen] = useState(active || defaultOpen);
  const [prevActive, setPrevActive] = useState(active);
  if (active !== prevActive) {
    setPrevActive(active);
    if (active) setOpen(true);
  }
  return [open, () => setOpen((v) => !v)] as const;
}

function GroupSection({ group, index, rail, idPrefix, activeOf, activeVariant, labels, LinkComponent, renderFeatureLock, onNavigate }: GroupSectionProps) {
  const hasActive = group.items.some(activeOf);
  const foldable = !!group.label && group.collapsible !== false;
  const [open, toggle] = useAutoExpand(hasActive, group.defaultOpen ?? true);
  const shown = !foldable || open;
  const listId = `${idPrefix}-group-${index}`;
  const headingId = `${listId}-label`;
  const foldedBadge = !shown
    ? group.items.reduce((n, item) => n + (typeof item.badge === 'number' && item.badge > 0 ? item.badge : 0), 0)
    : 0;

  return (
    <div>
      {group.label &&
        (foldable ? (
          <button
            type="button"
            id={headingId}
            onClick={toggle}
            aria-expanded={open}
            aria-controls={listId}
            className={cx(
              'mb-1 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground',
              rail && 'lg:hidden',
              FOCUS_RING,
            )}
          >
            <span className="min-w-0 flex-1 truncate">{group.label}</span>
            {foldedBadge > 0 && <CountChip text={sidebarBadgeText(foldedBadge)!} onSolid={false} />}
            <ChevronDownIcon className={cx('h-3.5 w-3.5 shrink-0 transition-transform duration-200', open && 'rotate-180')} />
          </button>
        ) : (
          <p
            id={headingId}
            className={cx('mb-1 flex min-h-8 items-center px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground', rail && 'lg:hidden')}
          >
            {group.label}
          </p>
        ))}
      {rail && index > 0 && <div className="mx-2 mb-2 hidden border-t border-border lg:block" aria-hidden="true" />}
      <ul
        id={listId}
        aria-labelledby={group.label ? headingId : undefined}
        className={cx('grid gap-1', !shown && (rail ? 'hidden lg:grid' : 'hidden'))}
      >
        {group.items.map((item) => (
          <SidebarItem
            key={item.key ?? item.href}
            item={item}
            active={activeOf(item)}
            rail={rail}
            activeVariant={activeVariant}
            labels={labels}
            LinkComponent={LinkComponent}
            renderFeatureLock={renderFeatureLock}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </div>
  );
}

function SidebarItem({
  item,
  active,
  rail,
  activeVariant,
  labels,
  LinkComponent,
  renderFeatureLock,
  onNavigate,
}: {
  item: AppSidebarItem;
  active: boolean;
  rail: boolean;
  activeVariant: 'solid' | 'soft';
  labels: AppSidebarLabels;
  LinkComponent: AppSidebarLinkComponent;
  renderFeatureLock?: AppSidebarProps['renderFeatureLock'];
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  const solid = active && activeVariant === 'solid';
  const badge = sidebarBadgeText(item.badge);
  const title = item.title ?? item.label;

  const base = cx(
    'relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
    rail && 'lg:justify-center lg:px-0',
    FOCUS_RING,
  );
  const inner = (
    <>
      {Icon ? <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" /> : <DotIcon className="h-[1.125rem] w-[1.125rem] shrink-0 opacity-60" />}
      <span className={cx('min-w-0 flex-1 truncate', rail && 'lg:sr-only')}>{item.label}</span>
      {item.soon && (
        <span
          className={cx(
            'shrink-0 rounded-full border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground',
            rail && 'lg:hidden',
          )}
        >
          {labels.soon}
        </span>
      )}
      {!item.soon && badge && (
        <>
          <span className={cx('shrink-0', rail && 'lg:hidden')}>
            <CountChip text={badge} onSolid={solid} />
          </span>
          {rail && <span className="absolute right-2 top-2 hidden h-2 w-2 rounded-full bg-primary ring-2 ring-card lg:block" aria-hidden="true" />}
        </>
      )}
    </>
  );

  let node: ReactNode;
  if (item.soon) {
    node = (
      <span aria-disabled="true" title={`${title} (${labels.soon})`} className={cx(base, 'cursor-not-allowed font-medium text-muted-foreground/60')}>
        {inner}
      </span>
    );
  } else {
    const className = cx(
      base,
      active
        ? solid
          ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
          : 'bg-primary/10 font-semibold text-primary'
        : 'font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground',
    );
    const external = item.external || isExternalHref(item.href);
    node = external ? (
      <a href={item.href} target="_blank" rel="noopener noreferrer" title={title} onClick={onNavigate} className={className}>
        {inner}
      </a>
    ) : (
      <LinkComponent href={item.href} title={title} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={className}>
        {inner}
      </LinkComponent>
    );
  }

  return <li>{item.feature && renderFeatureLock ? renderFeatureLock(item.feature, node, item) : node}</li>;
}

function CountChip({ text, onSolid }: { text: string; onSolid: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
        onSolid ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-primary/15 text-primary',
      )}
    >
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Account card                                                        */
/* ------------------------------------------------------------------ */

function AccountCard({
  user,
  rail,
  onSignOut,
  theme,
  footerExtra,
  labels,
}: {
  user?: AppSidebarUser | null;
  rail: boolean;
  onSignOut?: () => void;
  theme: AppSidebarProps['theme'];
  footerExtra?: ReactNode;
  labels: AppSidebarLabels;
}) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  useEffect(() => setAvatarFailed(false), [user?.avatarUrl]);

  const primary = user?.name || user?.email || '';
  const hasUser = !!primary;
  const showTheme = theme !== false;
  if (!hasUser && !showTheme && !onSignOut && !footerExtra) return null;

  return (
    <div className={cx('shrink-0 border-t border-border p-3', rail && 'lg:px-2')}>
      {footerExtra && <div className={cx('mb-3', rail && 'lg:hidden')}>{footerExtra}</div>}
      <div className={cx('rounded-2xl border border-border bg-background/60 p-3 shadow-sm', rail && 'lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none')}>
        {hasUser && (
          <div className={cx('flex items-center gap-3 px-1 pb-3', rail && 'lg:justify-center lg:px-0')} title={user?.email || primary}>
            {user?.avatarUrl && !avatarFailed ? (
              <img src={user.avatarUrl} alt="" onError={() => setAvatarFailed(true)} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {sidebarUserInitial(user)}
              </span>
            )}
            <span className={cx('min-w-0', rail && 'lg:sr-only')}>
              <span className="block text-xs text-muted-foreground">{labels.signedInAs}</span>
              <span className="block truncate text-sm font-medium text-foreground">{primary}</span>
              {user?.subtitle && <span className="block truncate text-xs text-muted-foreground">{user.subtitle}</span>}
            </span>
          </div>
        )}
        {(showTheme || onSignOut) && (
          <div className={cx('flex gap-2', rail && 'lg:flex-col lg:items-center')}>
            {showTheme && (
              <ThemeToggleButton
                isDark={theme ? theme.isDark : undefined}
                onToggle={theme ? theme.onToggle : undefined}
                label={labels.darkMode}
                className="bg-muted"
              />
            )}
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                title={labels.signOut}
                className={cx(
                  'flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-muted px-3 text-sm font-medium text-foreground transition-colors hover:bg-destructive/10 hover:text-destructive',
                  rail && 'lg:w-11 lg:flex-none lg:px-0',
                  FOCUS_RING,
                )}
              >
                <LogOutIcon className="h-4 w-4 shrink-0" />
                <span className={cx(rail && 'lg:sr-only')}>{labels.signOut}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Menu button for the app header                                      */
/* ------------------------------------------------------------------ */

export interface AppSidebarMenuButtonProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The AppSidebar `id`, wired to aria-controls. */
  controls?: string;
  label?: string;
  className?: string;
}

/** 44px hamburger for the phone/tablet header; hidden from 1024px where the sidebar is fixed. */
export function AppSidebarMenuButton({ open, onOpenChange, controls, label = 'Open menu', className = '' }: AppSidebarMenuButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onOpenChange(!open)}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={label}
      className={cx('inline-flex h-11 w-11 items-center justify-center rounded-xl text-foreground hover:bg-accent lg:hidden', FOCUS_RING, className)}
    >
      <MenuIcon className="h-5 w-5" />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Inline icons (no icon-library dependency)                           */
/* ------------------------------------------------------------------ */

function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}
const XIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
);
const MenuIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Svg>
);
const ChevronDownIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);
const ChevronsIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
  </Svg>
);
const LogOutIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </Svg>
);
const DotIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

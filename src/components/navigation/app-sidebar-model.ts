/**
 * Pure helpers behind AppSidebar: route matching, permission filtering, badge text and the avatar
 * initial. Kept free of React so `node --test` can exercise them directly.
 */

/** The minimum an item needs for matching and filtering (AppSidebarItem extends it). */
export interface SidebarItemShape {
  href: string;
  /** Match only the exact path (use for a dashboard at the app root, e.g. `/acme`). */
  exact?: boolean;
  /** Hide the item outright (the app already decided the user should not see it). */
  hidden?: boolean;
  /** Permission code(s); the item shows when `can` approves any of them. */
  permission?: string | string[];
}

export interface SidebarGroupShape<T extends SidebarItemShape = SidebarItemShape> {
  label?: string;
  hidden?: boolean;
  items: T[];
}

/** True for absolute http(s) links, which open in a new tab and never count as active. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function stripQueryAndHash(path: string): string {
  const cut = path.search(/[?#]/);
  const bare = cut === -1 ? path : path.slice(0, cut);
  // "/a/b/" and "/a/b" are the same route; keep a lone "/" as is.
  return bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
}

/**
 * Default active rule: an exact item matches its own path only; any other item also matches its
 * sub-routes (`/acme/invoices` is active on `/acme/invoices/42`), never a sibling that merely
 * shares a prefix (`/acme/invoices-archive`).
 */
export function isSidebarItemActive(item: Pick<SidebarItemShape, 'href' | 'exact'>, pathname: string | null | undefined): boolean {
  if (!pathname || isExternalHref(item.href)) return false;
  const href = stripQueryAndHash(item.href);
  const path = stripQueryAndHash(pathname);
  if (!href) return false;
  if (path === href) return true;
  if (item.exact || href === '/') return false;
  return path.startsWith(`${href}/`);
}

/** Whether an item survives the `hidden` flag and the permission check. */
export function isSidebarItemVisible(item: SidebarItemShape, can?: (permission: string) => boolean): boolean {
  if (item.hidden) return false;
  if (!item.permission || !can) return true;
  const codes = Array.isArray(item.permission) ? item.permission : [item.permission];
  if (codes.length === 0) return true;
  return codes.some((code) => can(code));
}

/** Drops hidden groups, filtered-out items and the groups left empty by that filtering. */
export function visibleSidebarGroups<T extends SidebarItemShape, G extends SidebarGroupShape<T>>(
  groups: G[],
  can?: (permission: string) => boolean,
): G[] {
  return groups
    .filter((g) => !g.hidden)
    .map((g) => ({ ...g, items: g.items.filter((item) => isSidebarItemVisible(item, can)) }))
    .filter((g) => g.items.length > 0);
}

/** Text for a numeric badge: nothing for 0 or less, "99+" past 99. Strings pass through. */
export function sidebarBadgeText(badge: number | string | null | undefined): string | null {
  if (badge === null || badge === undefined || badge === '') return null;
  if (typeof badge === 'number') {
    if (!Number.isFinite(badge) || badge <= 0) return null;
    return badge > 99 ? '99+' : String(Math.floor(badge));
  }
  return badge;
}

/** One uppercase letter for the avatar: from the name, else the email, else "?". */
export function sidebarUserInitial(user: { name?: string | null; email?: string | null } | null | undefined): string {
  const source = (user?.name || user?.email || '').trim();
  const first = source.match(/[\p{L}\p{N}]/u)?.[0];
  return first ? first.toUpperCase() : '?';
}

/** Up to two letters for a logo fallback tile ("Small Steps" gives "SS", "acme" gives "AC"). */
export function brandInitials(name: string | null | undefined): string {
  const words = (name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

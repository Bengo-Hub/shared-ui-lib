import * as react_jsx_runtime from 'react/jsx-runtime';
import { ComponentType, ReactNode } from 'react';

/**
 * Pure helpers behind AppSidebar: route matching, permission filtering, badge text and the avatar
 * initial. Kept free of React so `node --test` can exercise them directly.
 */
/** The minimum an item needs for matching and filtering (AppSidebarItem extends it). */
interface SidebarItemShape {
    href: string;
    /** Match only the exact path (use for a dashboard at the app root, e.g. `/acme`). */
    exact?: boolean;
    /** Hide the item outright (the app already decided the user should not see it). */
    hidden?: boolean;
    /** Permission code(s); the item shows when `can` approves any of them. */
    permission?: string | string[];
}
interface SidebarGroupShape<T extends SidebarItemShape = SidebarItemShape> {
    label?: string;
    hidden?: boolean;
    items: T[];
}
/**
 * Default active rule: an exact item matches its own path only; any other item also matches its
 * sub-routes (`/acme/invoices` is active on `/acme/invoices/42`), never a sibling that merely
 * shares a prefix (`/acme/invoices-archive`).
 */
declare function isSidebarItemActive(item: Pick<SidebarItemShape, 'href' | 'exact'>, pathname: string | null | undefined): boolean;
/** Whether an item survives the `hidden` flag and the permission check. */
declare function isSidebarItemVisible(item: SidebarItemShape, can?: (permission: string) => boolean): boolean;
/** Drops hidden groups, filtered-out items and the groups left empty by that filtering. */
declare function visibleSidebarGroups<T extends SidebarItemShape, G extends SidebarGroupShape<T>>(groups: G[], can?: (permission: string) => boolean): G[];
/** Text for a numeric badge: nothing for 0 or less, "99+" past 99. Strings pass through. */
declare function sidebarBadgeText(badge: number | string | null | undefined): string | null;

type AppSidebarIcon = ComponentType<{
    className?: string;
}>;
interface AppSidebarItem extends SidebarItemShape {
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
interface AppSidebarGroup {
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
interface AppSidebarBrand {
    /** Tenant name, shown as the wordmark beside the logo. */
    name: string;
    logoUrl?: string | null;
    /** Reverse logo for dark mode; falls back to `logoUrl`. */
    darkLogoUrl?: string | null;
    /** Square mark for the collapsed rail when `logoUrl` is a wide wordmark. */
    iconUrl?: string | null;
    /**
     * Whether the name shows beside the logo. Left out, TenantLogo decides from the image's shape
     * (name beside a square mark, hidden next to a wide wordmark). "mark" forces the name on,
     * "wordmark" forces it off.
     */
    logoVariant?: 'mark' | 'wordmark';
    /** Small role pill after the name, e.g. "Staff" or "Admin". */
    badge?: string;
    /** Makes the brand block a link (usually the app's home). */
    href?: string;
}
interface AppSidebarUser {
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
    /** Optional third line, e.g. the role. */
    subtitle?: string | null;
}
interface AppSidebarLabels {
    navigation: string;
    signedInAs: string;
    signOut: string;
    soon: string;
    collapse: string;
    expand: string;
    closeMenu: string;
    darkMode: string;
}
type AppSidebarLinkComponent = ComponentType<{
    href: string;
    className?: string;
    title?: string;
    onClick?: () => void;
    'aria-current'?: 'page' | undefined;
    'aria-label'?: string;
    children: ReactNode;
}>;
interface AppSidebarProps {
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
    theme?: {
        isDark?: boolean;
        onToggle?: () => void;
    } | false;
    /** Shows placeholder rows while the app is still resolving permissions or modules. */
    loading?: boolean;
    /** "solid" (default) fills the active item with the tenant primary colour; "soft" tints it. */
    activeVariant?: 'solid' | 'soft';
    labels?: Partial<AppSidebarLabels>;
    /** Element id, for an outside menu button's `aria-controls`. */
    id?: string;
    className?: string;
}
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
declare function AppSidebar({ groups, brand, user, onSignOut, headerExtra, footerExtra, pathname, isActive, can, renderFeatureLock, LinkComponent, collapsed: collapsedProp, defaultCollapsed, onCollapsedChange, collapsible, mobileOpen, onMobileOpenChange, theme, loading, activeVariant, labels: labelOverrides, id, className, }: AppSidebarProps): react_jsx_runtime.JSX.Element;
interface AppSidebarMenuButtonProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** The AppSidebar `id`, wired to aria-controls. */
    controls?: string;
    label?: string;
    className?: string;
}
/** 44px hamburger for the phone/tablet header; hidden from 1024px where the sidebar is fixed. */
declare function AppSidebarMenuButton({ open, onOpenChange, controls, label, className }: AppSidebarMenuButtonProps): react_jsx_runtime.JSX.Element;

export { AppSidebar as A, type AppSidebarBrand as a, type AppSidebarGroup as b, type AppSidebarItem as c, type AppSidebarLabels as d, type AppSidebarLinkComponent as e, AppSidebarMenuButton as f, type AppSidebarMenuButtonProps as g, type AppSidebarProps as h, type AppSidebarUser as i, type AppSidebarIcon as j, isSidebarItemActive as k, isSidebarItemVisible as l, sidebarBadgeText as s, visibleSidebarGroups as v };

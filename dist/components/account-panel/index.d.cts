import * as react from 'react';
import * as react_jsx_runtime from 'react/jsx-runtime';

/**
 * Data side of the organisation switcher: which of the signed-in person's organisations can use
 * this app, from auth-api GET /api/v1/auth/me/memberships?service=<tag>. No React here, so the
 * rules are tested with node --test.
 */
declare const ORG_SWITCHER_PATH = "/api/v1/auth/me/memberships";
interface SwitchableOrganisation {
    id: string;
    name: string;
    slug: string;
    /** Active service tags; null when auth-api could not read them (kept, the sign-in still checks). */
    services?: string[] | null;
    /** Never plan-gated (platform, exempt, demo), so every app serves it. */
    all_services?: boolean;
}
interface OrgSwitcherSource {
    /** The host app's resolved auth-api base URL, e.g. https://sso.codevertexafrica.com. */
    authApiBase: string;
    /** Returns the signed-in user's access token (any tenant: memberships are per person).
     *  Not needed with withCredentials. */
    getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>;
    /** Send the auth-api session cookie instead of a bearer token: for a page that keeps its
     *  session in cookies only (the accounts dashboard). */
    withCredentials?: boolean;
    /** This app's service tag as subscriptions-api names it: pos, inventory, treasury, ...; or ANY_SERVICE
     *  for a platform-wide app every organisation uses (notifications, subscriptions, mail, ticketing). */
    service: string;
}
/** The service of a platform-wide app: every organisation the person may switch to qualifies. */
declare const ANY_SERVICE = "*";
/** Keeps only organisations that can use service, once each. Unknown services count as yes. */
declare function switchableOrganisations(list: SwitchableOrganisation[], service: string): SwitchableOrganisation[];
/** The switcher shows only when at least two organisations qualify. */
declare function shouldShowOrgSwitcher(list: SwitchableOrganisation[]): boolean;
declare function fetchSwitchableOrganisations(source: OrgSwitcherSource, fetchImpl?: typeof fetch): Promise<SwitchableOrganisation[]>;

/**
 * Organisation switcher for the account panel. Lists the signed-in person's organisations that
 * can use this app and renders nothing when fewer than two qualify, so a person in one
 * organisation, or in two where only one has this app, never sees it.
 *
 * Choosing an organisation calls the host's onSwitch, which restarts the app's own SSO sign-in
 * with tenant=<slug>. Every token stays scoped to one tenant; nothing here swaps tokens.
 */
interface OrgSwitcherProps extends OrgSwitcherSource {
    /** The organisation the app is signed in to now. */
    currentSlug: string;
    /** Restart the app's own sign-in for slug, e.g. (slug) => redirectToSSO(slug, `/${slug}`). */
    onSwitch: (slug: string) => void;
    /** User id or email, so a different user on the same browser never sees the last one's list. */
    userKey?: string | null;
}
/** Loads the switchable organisations at most once a minute per user and service. */
declare function useSwitchableOrganisations(props: OrgSwitcherSource & {
    userKey?: string | null;
}): {
    organisations: SwitchableOrganisation[];
    loading: boolean;
};
declare function OrgSwitcher(props: OrgSwitcherProps & {
    className?: string;
}): react_jsx_runtime.JSX.Element | null;

/**
 * Right-side slide-over account panel — the piece missing from every *-ui's
 * profile menu today (a small anchored dropdown, not a real account surface).
 * Mirrors Zoho Accounts/Zoho Mail's own account popup: avatar, name, email,
 * Sign Out, an optional resource-links list, and an optional `children` slot
 * for host-specific content (subscription/plan info, storage usage, an
 * AppSwitcherGrid, etc. — this component only owns the shell/chrome).
 *
 * Portals to `document.body`: a `fixed inset-0` overlay rendered inline gets
 * clipped/mispositioned by ANY ancestor establishing a CSS containing block
 * for fixed descendants (a `transform`, `filter`, or `backdrop-filter` —
 * e.g. a header using `backdrop-blur-*`, a very common host pattern in this
 * fleet). Portalling to body is the only placement immune to a host's layout.
 */
interface AccountPanelUser {
    name: string;
    email: string;
    avatarUrl?: string | null;
}
interface AccountPanelLink {
    label: string;
    href: string;
}
interface AccountPanelProps {
    open: boolean;
    onClose: () => void;
    user: AccountPanelUser;
    onSignOut: () => void;
    /** e.g. User Guide / Help / Docs — rendered as a simple link list below the main content. */
    links?: AccountPanelLink[];
    /** Host-specific content (plan/subscription info, storage bar, app switcher…). */
    children?: React.ReactNode;
    /**
     * Organisation switcher settings. Shown only when two or more of the person's organisations
     * have this app's service; omit it in an app that serves a single organisation.
     */
    orgSwitcher?: OrgSwitcherProps;
}
declare function AccountPanel({ open, onClose, user, onSignOut, links, children, orgSwitcher }: AccountPanelProps): react.ReactPortal | null;

export { ANY_SERVICE, AccountPanel, type AccountPanelLink, type AccountPanelProps, type AccountPanelUser, ORG_SWITCHER_PATH, OrgSwitcher, type OrgSwitcherProps, type OrgSwitcherSource, type SwitchableOrganisation, fetchSwitchableOrganisations, shouldShowOrgSwitcher, switchableOrganisations, useSwitchableOrganisations };

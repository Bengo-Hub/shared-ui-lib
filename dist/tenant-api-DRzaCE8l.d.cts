import { S as ServiceBrandingEntry } from './service-name-0V_rOWyS.cjs';

/**
 * Dependency-free tenant-brand cache backed by native IndexedDB.
 *
 * shared-ui-lib has no Dexie (or any other IndexedDB wrapper) dependency, so this is a small
 * native implementation — just enough to cache-first paint tenant branding and survive offline
 * reloads / weak wifi, matching the shape pos-ui's Dexie-backed `kv-cache.ts` already used
 * (`kvKey` / `getKV` / `setKV`) before this module existed.
 *
 * Host apps that already have a richer cache for OTHER datasets too (pos-ui's Dexie `kvCache`
 * table backs POS settings, tenders, categories, outlet info, recent orders, etc. — not just
 * tenant branding) should NOT be forced onto a second, competing cache implementation just for
 * this module. Instead they can construct a `TenantCacheAdapter` that wraps their own
 * get/set and pass it into `fetchTenantBySlug` / `TenantBrandingProvider`. Apps with no
 * pre-existing cache (inventory-ui, ordering-frontend) can just use `defaultTenantCacheAdapter`.
 */
/** Minimal interface `fetchTenantBySlug` needs from a cache — swap in any backing store. */
interface TenantCacheAdapter {
    getKV<T = unknown>(key: string): Promise<T | undefined>;
    setKV(key: string, tenantId: string, data: unknown): Promise<void>;
}
/** Namespaces a cache key per dataset + tenant (and outlet, where the dataset is outlet-scoped). */
declare function kvKey(dataset: string, tenantId: string, outletId?: string): string;
/** Default cache adapter — native IndexedDB, zero extra dependencies. */
declare const defaultTenantCacheAdapter: TenantCacheAdapter;

/**
 * Public tenant API from auth-service (no auth required) — GET /api/v1/tenants/by-slug/{slug}.
 *
 * Consolidates the three near-identical copies that had drifted across pos-ui, inventory-ui and
 * ordering-frontend. This module never reads `process.env` / Next.js `useParams()` itself —
 * matching this package's existing convention (see `app-switcher/service-registry.ts`) of never
 * reaching into a host app's env or router internally. The host app resolves its own auth-api
 * base URL and slug and passes them in.
 */

interface TenantBrandMetadata {
    logo_url?: string;
    logoUrl?: string;
    /** Reverse logo for dark backgrounds. */
    logo_dark_url?: string;
    logoDarkUrl?: string;
    primary_color?: string;
    primaryColor?: string;
    secondary_color?: string;
    secondaryColor?: string;
    org_name?: string;
    orgName?: string;
    /** Optional image or video URL shown on the POS terminal screensaver (pos-ui only). */
    pos_screensaver_url?: string;
}
interface TenantBrandColors {
    primary?: string;
    secondary?: string;
    accent?: string;
}
interface TenantResponse {
    id: string;
    name: string;
    slug: string;
    status?: string;
    use_case?: string;
    logo_url?: string;
    logo_dark_url?: string;
    brand_colors?: TenantBrandColors;
    contact_email?: string;
    website?: string;
    metadata?: Record<string, unknown>;
}
interface TenantBrand {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    /** Reverse logo for dark mode (auth-api `logo_dark_url` or metadata). Optional; TenantLogo falls back to `logoUrl`. */
    logoDarkUrl?: string | null;
    primaryColor: string | null;
    secondaryColor: string | null;
    orgName: string;
    useCase: string;
    /** Image or video URL for the POS terminal screensaver. Null/undefined = use default. Optional — pos-ui only. */
    posScreensaverUrl?: string | null;
    /** Tenant contact email — used as a default payer email so cashiers needn't type one. Optional — pos-ui only. */
    contactEmail?: string | null;
    /**
     * The tenant's own names and icons per app (auth-api metadata `service_branding`), keyed by
     * service: ordering, pos, logistics, rider. See getServiceTitle(appName, serviceKey).
     */
    serviceBranding?: Record<string, ServiceBrandingEntry>;
}
/** The tenant's branding for one app, or null when it uses the default. */
declare function serviceBrandingFor(brand: Pick<TenantBrand, 'serviceBranding'> | null | undefined, service: string): ServiceBrandingEntry | null;
declare function parseBrandFromTenant(t: TenantResponse): TenantBrand;
/**
 * Cache-first, background-refresh tenant lookup: a cached hit paints instantly (branding
 * survives offline reloads / weak wifi) while a fresh fetch refreshes the cache for next time.
 * On a cache miss, waits on the network fetch (bounded by an 8s AbortSignal timeout so a
 * slow/unreachable auth-api can't leave a caller's loading state stuck indefinitely).
 *
 * @param slug Tenant URL slug. Empty/falsy resolves to `null` immediately.
 * @param authApiBase Host app's own resolved auth-api base URL (this module never reads
 *   `process.env` itself).
 * @param cache Optional cache adapter. Defaults to the dependency-free native-IndexedDB
 *   adapter; pass your own to reuse an existing cache (e.g. pos-ui's Dexie-backed one).
 * @param onFresh Optional callback invoked with the network-refreshed brand once the
 *   background refresh (fired after a cache hit) resolves. Without this, a stale cached
 *   value (e.g. captured before a tenant's logo/colors were ever set) would be re-served
 *   verbatim on every subsequent call forever — the refresh updated the KV cache for a
 *   "next call" that itself always hits the same stale-serving cache-first branch, so the
 *   UI never actually caught up. Callers (e.g. TenantBrandingProvider) should use this to
 *   push the fresh value into whatever reactive state is driving the UI.
 */
declare function fetchTenantBySlug(slug: string, authApiBase: string, cache?: TenantCacheAdapter, onFresh?: (brand: TenantBrand) => void): Promise<TenantBrand | null>;

export { type TenantBrand as T, type TenantCacheAdapter as a, type TenantBrandColors as b, type TenantBrandMetadata as c, type TenantResponse as d, defaultTenantCacheAdapter as e, fetchTenantBySlug as f, kvKey as k, parseBrandFromTenant as p, serviceBrandingFor as s };

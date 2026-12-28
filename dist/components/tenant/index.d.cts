import { T as TenantBrand, a as TenantCacheAdapter } from '../../tenant-api-Bd_ZJrJa.cjs';
export { b as TenantBrandColors, c as TenantBrandMetadata, d as TenantResponse, e as defaultTenantCacheAdapter, f as fetchTenantBySlug, k as kvKey, p as parseBrandFromTenant, s as serviceBrandingFor } from '../../tenant-api-Bd_ZJrJa.cjs';
export { S as ServiceBrandingEntry, s as serviceAppName, a as serviceBrandingEntry, b as serviceBrandingMap, c as serviceFullName, d as serviceShortName, t as tenantBrandWord } from '../../service-name-0V_rOWyS.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { ReactNode } from 'react';
import { h as AppSidebarProps, a as AppSidebarBrand } from '../../app-sidebar-lUM2d1LE.cjs';

/**
 * An outlet's brand as auth-api resolves it (GET /api/v1/tenants/{slug}/outlets, public): its own
 * logo, colours, name and contacts where it set them, else the tenant's.
 */
interface OutletBrand {
    name?: string;
    logo_url?: string;
    colors?: {
        primary?: string;
        secondary?: string;
        accent?: string;
    };
    website?: string;
    contact_email?: string;
    contact_phone?: string;
}
/** Outlet brands of one tenant, by outlet id. */
type OutletBrands = Record<string, OutletBrand>;
/** Reads the outlets response into brands by outlet id. */
declare function parseOutletBrands(body: unknown): OutletBrands;
/** The brand fields an outlet can have of its own. */
type OutletBrandable = Pick<TenantBrand, 'name' | 'orgName' | 'logoUrl' | 'primaryColor' | 'secondaryColor'> & Partial<Pick<TenantBrand, 'logoDarkUrl' | 'contactEmail' | 'serviceBranding'>>;
/**
 * The tenant brand with the outlet's own parts on top. An outlet with its own logo drops the
 * tenant's dark logo, and one with its own name drops the tenant's app names, so nothing of the
 * tenant shows next to the outlet's.
 */
declare function withOutletBrand<T extends OutletBrandable>(tenant: T, outlet: OutletBrand | null | undefined): T;

/** Loads every outlet's brand for a tenant, cached the way the tenant's own brand is. */
declare function fetchOutletBrands(slug: string, authApiBase: string, cache?: TenantCacheAdapter, onFresh?: (brands: OutletBrands) => void): Promise<OutletBrands | null>;
interface UseOutletBrandOptions {
    slug: string;
    /** The outlet being looked at. Empty, null or "all" means the whole business: the tenant's brand. */
    outletId?: string | null;
    /** Host app's own resolved auth-api base URL. */
    authApiBase: string;
    cache?: TenantCacheAdapter;
}
/**
 * The brand to show for the outlet being looked at. Apps with their own branding provider wrap
 * their tenant brand with this; `TenantBrandingProvider` does it itself through its `outletId`.
 */
declare function useOutletBrand<T extends OutletBrandable>(tenant: T, options: UseOutletBrandOptions): T;

/**
 * Text colour (HSL triplet) that reads on a filled `--primary` surface: near-black on a light brand
 * colour (yellow, lime, sky), white otherwise. Uses WCAG relative luminance, choosing whichever
 * gives the higher contrast ratio, so a tenant's pale brand never leaves white text unreadable.
 */
declare function readableForegroundHsl(hex: string): string;
interface TenantBrandingContextType {
    slug: string;
    tenant: TenantBrand | null;
    isLoading: boolean;
    error: Error | null;
    /**
     * App title for headers: the tenant's own name for this app when `serviceKey` is given and the
     * tenant set one (auth-api `service_branding`, e.g. "Loft Till" for pos), else
     * "<First word of tenant> <appName>".
     */
    getServiceTitle: (appName: string, serviceKey?: string) => string;
}
interface TenantBrandingProviderProps {
    children: ReactNode;
    /** Tenant URL slug. The host app resolves this itself (e.g. via `useParams()`); this module never reads the router. */
    slug: string;
    /**
     * The outlet being looked at, from the host app's outlet switcher. An outlet with its own logo,
     * colours or name is shown with them; empty, null or "all" shows the tenant's.
     */
    outletId?: string | null;
    /** Host app's own resolved auth-api base URL. This module never reads `process.env` itself. */
    authApiBase: string;
    /** Cache adapter. Defaults to the dependency-free native-IndexedDB adapter; pass your own (e.g. a Dexie-backed one) to reuse an existing cache instead of running a second one. */
    cache?: TenantCacheAdapter;
    /** Fallback primary color used ONLY while no tenant has resolved yet. Defaults to a generic indigo — pass your app's own default brand color to avoid an unbranded flash. */
    defaultPrimaryColor?: string;
    /** Fallback secondary color used ONLY while no tenant has resolved yet. Defaults to a generic indigo. */
    defaultSecondaryColor?: string;
    /**
     * Set to `false` to disable this provider's own CSS-variable side effects
     * (`--tenant-primary`/`--tenant-secondary`/`--tenant-logo-url` and the derived
     * `--primary`/`--ring`/`--brand-primary`/`--brand-emphasis`/`--brand-dark`/`--primary-dark`
     * tokens). Use this when the host app already drives theming from a separate source (e.g. its
     * own `/config`-based brand-theme sync) and would otherwise fight this provider over the same
     * variables. Defaults to `true`.
     */
    applyCssVariables?: boolean;
}
declare function TenantBrandingProvider({ children, slug, outletId, authApiBase, cache, defaultPrimaryColor, defaultSecondaryColor, applyCssVariables, }: TenantBrandingProviderProps): react_jsx_runtime.JSX.Element;
declare function useTenantBranding(): TenantBrandingContextType;

interface TenantAppSidebarProps extends Omit<AppSidebarProps, 'brand'> {
    /** Overrides for the brand; anything left out comes from the current tenant. */
    brand?: Partial<AppSidebarBrand>;
    /** App name for the header when the tenant has no logo, e.g. "POS" gives "Acme POS". */
    appName?: string;
    /** auth-api service key so a tenant's own app name ("Loft Till") wins over `appName`. */
    serviceKey?: string;
}
/**
 * AppSidebar with the brand filled from TenantBrandingProvider: the current tenant's logo, dark
 * logo and name. Import it from this same subpath as the provider
 * (`@bengo-hub/shared-ui-lib/tenant`) so both share one context. Colours already follow the tenant
 * through the provider's CSS variables.
 */
declare function TenantAppSidebar({ brand, appName, serviceKey, ...rest }: TenantAppSidebarProps): react_jsx_runtime.JSX.Element;

export { type OutletBrand, type OutletBrands, TenantAppSidebar, type TenantAppSidebarProps, TenantBrand, type TenantBrandingContextType, TenantBrandingProvider, type TenantBrandingProviderProps, TenantCacheAdapter, type UseOutletBrandOptions, fetchOutletBrands, parseOutletBrands, readableForegroundHsl, useOutletBrand, useTenantBranding, withOutletBrand };

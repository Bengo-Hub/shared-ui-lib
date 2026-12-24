import { T as TenantBrand, a as TenantCacheAdapter } from '../../tenant-api-DRzaCE8l.cjs';
export { b as TenantBrandColors, c as TenantBrandMetadata, d as TenantResponse, e as defaultTenantCacheAdapter, f as fetchTenantBySlug, k as kvKey, p as parseBrandFromTenant, s as serviceBrandingFor } from '../../tenant-api-DRzaCE8l.cjs';
export { S as ServiceBrandingEntry, s as serviceAppName, a as serviceBrandingEntry, b as serviceBrandingMap, c as serviceFullName, d as serviceShortName, t as tenantBrandWord } from '../../service-name-0V_rOWyS.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { ReactNode } from 'react';
import { h as AppSidebarProps, a as AppSidebarBrand } from '../../app-sidebar-lUM2d1LE.cjs';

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
declare function TenantBrandingProvider({ children, slug, authApiBase, cache, defaultPrimaryColor, defaultSecondaryColor, applyCssVariables, }: TenantBrandingProviderProps): react_jsx_runtime.JSX.Element;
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

export { TenantAppSidebar, type TenantAppSidebarProps, TenantBrand, type TenantBrandingContextType, TenantBrandingProvider, type TenantBrandingProviderProps, TenantCacheAdapter, readableForegroundHsl, useTenantBranding };

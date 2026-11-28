'use client';

import { AppSidebar, type AppSidebarBrand, type AppSidebarProps } from '../navigation/app-sidebar';
import { useTenantBranding } from './tenant-branding-provider';

export interface TenantAppSidebarProps extends Omit<AppSidebarProps, 'brand'> {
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
export function TenantAppSidebar({ brand, appName, serviceKey, ...rest }: TenantAppSidebarProps) {
  const { tenant, slug, getServiceTitle } = useTenantBranding();
  const tenantName = tenant?.name || tenant?.orgName || slug || '';
  const name = brand?.name ?? (appName ? getServiceTitle(appName, serviceKey) : tenantName);
  const resolved: AppSidebarBrand = {
    ...brand,
    name,
    logoUrl: brand?.logoUrl !== undefined ? brand.logoUrl : tenant?.logoUrl ?? null,
    darkLogoUrl: brand?.darkLogoUrl !== undefined ? brand.darkLogoUrl : tenant?.logoDarkUrl ?? null,
  };
  return <AppSidebar {...rest} brand={resolved} />;
}

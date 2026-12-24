import type { TenantBrand } from '../tenant/tenant-api';
import type { RecapBrand } from './types';

/**
 * The recap branding of a tenant from shared-ui-lib's tenant branding (useTenantBranding),
 * so every app brands its year in review the same way. fallbackPrimary is the app's own
 * neutral default colour, used only when the tenant has none.
 */
export function recapBrandFromTenant(tenant: TenantBrand | null | undefined, fallbackPrimary = '#1f2937'): RecapBrand {
  return {
    name: tenant?.orgName || tenant?.name || '',
    logoUrl: tenant?.logoUrl ?? null,
    theme: {
      primary: tenant?.primaryColor || fallbackPrimary,
      secondary: tenant?.secondaryColor || undefined,
    },
  };
}

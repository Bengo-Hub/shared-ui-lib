import type { TenantBrand } from './tenant-api';

/**
 * An outlet's brand as auth-api resolves it (GET /api/v1/tenants/{slug}/outlets, public): its own
 * logo, colours, name and contacts where it set them, else the tenant's.
 */
export interface OutletBrand {
  name?: string;
  logo_url?: string;
  colors?: { primary?: string; secondary?: string; accent?: string };
  website?: string;
  contact_email?: string;
  contact_phone?: string;
}

/** Outlet brands of one tenant, by outlet id. */
export type OutletBrands = Record<string, OutletBrand>;

/** Reads the outlets response into brands by outlet id. */
export function parseOutletBrands(body: unknown): OutletBrands {
  const wrapped = body as { data?: unknown; outlets?: unknown } | null;
  const list = Array.isArray(body) ? body : (wrapped?.data ?? wrapped?.outlets);
  const out: OutletBrands = {};
  if (!Array.isArray(list)) return out;
  for (const o of list as { id?: string; effective_brand?: OutletBrand | null }[]) {
    if (o?.id && o.effective_brand) out[o.id] = o.effective_brand;
  }
  return out;
}

/** The brand fields an outlet can have of its own. */
export type OutletBrandable = Pick<TenantBrand, 'name' | 'orgName' | 'logoUrl' | 'primaryColor' | 'secondaryColor'> &
  Partial<Pick<TenantBrand, 'logoDarkUrl' | 'contactEmail' | 'serviceBranding'>>;

/**
 * The tenant brand with the outlet's own parts on top. An outlet with its own logo drops the
 * tenant's dark logo, and one with its own name drops the tenant's app names, so nothing of the
 * tenant shows next to the outlet's.
 */
export function withOutletBrand<T extends OutletBrandable>(tenant: T, outlet: OutletBrand | null | undefined): T {
  if (!outlet) return tenant;
  const ownLogo = !!outlet.logo_url && outlet.logo_url !== tenant.logoUrl;
  const ownName = !!outlet.name && outlet.name !== tenant.name;
  return {
    ...tenant,
    ...(ownLogo && { logoUrl: outlet.logo_url, logoDarkUrl: null }),
    ...(ownName && { name: outlet.name, orgName: outlet.name, serviceBranding: undefined }),
    primaryColor: outlet.colors?.primary || tenant.primaryColor,
    secondaryColor: outlet.colors?.secondary || tenant.secondaryColor,
    ...(outlet.contact_email && { contactEmail: outlet.contact_email }),
  };
}

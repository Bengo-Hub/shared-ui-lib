'use client';

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { defaultTenantCacheAdapter, kvKey, type TenantCacheAdapter } from './kv-cache';
import { parseOutletBrands, withOutletBrand, type OutletBrandable, type OutletBrands } from './outlet-brand-model';
import { cacheFirst } from './tenant-api';

/** Loads every outlet's brand for a tenant, cached the way the tenant's own brand is. */
export async function fetchOutletBrands(
  slug: string,
  authApiBase: string,
  cache: TenantCacheAdapter = defaultTenantCacheAdapter,
  onFresh?: (brands: OutletBrands) => void
): Promise<OutletBrands | null> {
  if (!slug) return null;
  return cacheFirst(
    `${authApiBase}/api/v1/tenants/${encodeURIComponent(slug)}/outlets`,
    kvKey('outlet-brands', slug),
    slug,
    parseOutletBrands,
    cache,
    onFresh
  );
}

export interface UseOutletBrandOptions {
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
export function useOutletBrand<T extends OutletBrandable>(tenant: T, options: UseOutletBrandOptions): T {
  const { slug, authApiBase, cache } = options;
  const outletId = options.outletId && options.outletId !== 'all' ? options.outletId : '';
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => ['tenant', slug, 'outlet-brands'], [slug]);
  const { data } = useQuery({
    queryKey,
    queryFn: () =>
      fetchOutletBrands(slug, authApiBase, cache, (fresh) => {
        queryClient.setQueryData(queryKey, fresh);
      }),
    staleTime: 6 * 60 * 60 * 1000,
    enabled: !!slug && !!outletId,
    retry: 1,
  });
  const outlet = outletId ? data?.[outletId] : undefined;
  return useMemo(() => withOutletBrand(tenant, outlet), [tenant, outlet]);
}

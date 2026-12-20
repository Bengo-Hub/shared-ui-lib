/**
 * Data side of the organisation switcher: which of the signed-in person's organisations can use
 * this app, from auth-api GET /api/v1/auth/me/memberships?service=<tag>. No React here, so the
 * rules are tested with node --test.
 */

export const ORG_SWITCHER_PATH = '/api/v1/auth/me/memberships';

export interface SwitchableOrganisation {
  id: string;
  name: string;
  slug: string;
  /** Active service tags; null when auth-api could not read them (kept, the sign-in still checks). */
  services?: string[] | null;
  /** Never plan-gated (platform, exempt, demo), so every app serves it. */
  all_services?: boolean;
}

export interface OrgSwitcherSource {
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
export const ANY_SERVICE = '*';

/** Keeps only organisations that can use service, once each. Unknown services count as yes. */
export function switchableOrganisations(list: SwitchableOrganisation[], service: string): SwitchableOrganisation[] {
  const tag = service.trim().toLowerCase();
  const seen = new Set<string>();
  return list.filter((o) => {
    if (!o.slug || seen.has(o.slug)) return false;
    seen.add(o.slug);
    if (!tag || tag === ANY_SERVICE || o.all_services || o.services == null) return true;
    return o.services.some((s) => s.toLowerCase() === tag);
  });
}

/** The switcher shows only when at least two organisations qualify. */
export function shouldShowOrgSwitcher(list: SwitchableOrganisation[]): boolean {
  return list.length >= 2;
}

export async function fetchSwitchableOrganisations(
  source: OrgSwitcherSource,
  fetchImpl: typeof fetch = fetch,
): Promise<SwitchableOrganisation[]> {
  const url = `${source.authApiBase.replace(/\/+$/, '')}${ORG_SWITCHER_PATH}?service=${encodeURIComponent(source.service)}`;
  let init: RequestInit;
  if (source.withCredentials) {
    init = { headers: { Accept: 'application/json' }, credentials: 'include' };
  } else {
    const token = await source.getAccessToken?.();
    if (!token) return [];
    init = { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } };
  }
  const res = await fetchImpl(url, init);
  if (!res.ok) throw new Error(`memberships ${res.status}`);
  const body = (await res.json()) as { tenants?: SwitchableOrganisation[] };
  // Filter again here: an older auth-api ignores ?service= and sends no services (all kept).
  return switchableOrganisations(body.tenants ?? [], source.service);
}

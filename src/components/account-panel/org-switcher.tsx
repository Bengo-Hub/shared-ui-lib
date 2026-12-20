'use client';

import { useEffect, useState } from 'react';
import { Building2, Check, Loader2 } from 'lucide-react';
import {
  fetchSwitchableOrganisations,
  shouldShowOrgSwitcher,
  type OrgSwitcherSource,
  type SwitchableOrganisation,
} from './org-switcher-model';

/**
 * Organisation switcher for the account panel. Lists the signed-in person's organisations that
 * can use this app and renders nothing when fewer than two qualify, so a person in one
 * organisation, or in two where only one has this app, never sees it.
 *
 * Choosing an organisation calls the host's onSwitch, which restarts the app's own SSO sign-in
 * with tenant=<slug>. Every token stays scoped to one tenant; nothing here swaps tokens.
 */
export interface OrgSwitcherProps extends OrgSwitcherSource {
  /** The organisation the app is signed in to now. */
  currentSlug: string;
  /** Restart the app's own sign-in for slug, e.g. (slug) => redirectToSSO(slug, `/${slug}`). */
  onSwitch: (slug: string) => void;
  /** User id or email, so a different user on the same browser never sees the last one's list. */
  userKey?: string | null;
}

const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { at: number; list: SwitchableOrganisation[] }>();

function cached(key: string): SwitchableOrganisation[] | undefined {
  const hit = cache.get(key);
  return hit && Date.now() - hit.at < CACHE_TTL_MS ? hit.list : undefined;
}

/** Loads the switchable organisations at most once a minute per user and service. */
export function useSwitchableOrganisations(props: OrgSwitcherSource & { userKey?: string | null }) {
  const { authApiBase, getAccessToken, withCredentials, service, userKey } = props;
  const key = `${authApiBase}|${userKey ?? ''}|${service}`;
  const [list, setList] = useState<SwitchableOrganisation[]>(() => cached(key) ?? []);
  const [loading, setLoading] = useState(() => !cached(key));

  useEffect(() => {
    const hit = cached(key);
    if (hit) {
      setList(hit);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchSwitchableOrganisations({ authApiBase, getAccessToken, withCredentials, service })
      .then((orgs) => {
        cache.set(key, { at: Date.now(), list: orgs });
        if (!cancelled) setList(orgs);
      })
      .catch(() => {
        // No switcher is the safe answer when the list cannot load; the app still works.
        if (!cancelled) setList([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // getAccessToken is often an inline arrow; the key already covers what changes the answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { organisations: list, loading };
}

export function OrgSwitcher(props: OrgSwitcherProps & { className?: string }) {
  const { currentSlug, onSwitch, className } = props;
  const { organisations } = useSwitchableOrganisations(props);
  const [switching, setSwitching] = useState<string | null>(null);

  if (!shouldShowOrgSwitcher(organisations)) return null;

  return (
    <div className={className}>
      <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Organisation</p>
      <ul className="flex flex-col gap-0.5">
        {organisations.map((org) => {
          const current = org.slug === currentSlug;
          return (
            <li key={org.slug}>
              <button
                type="button"
                disabled={current || switching !== null}
                aria-current={current ? 'true' : undefined}
                onClick={() => {
                  setSwitching(org.slug);
                  onSwitch(org.slug);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground ${current ? 'bg-secondary' : 'hover:bg-secondary disabled:opacity-60'}`}
              >
                <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{org.name || org.slug}</span>
                {current && <Check className="h-4 w-4 shrink-0 text-primary" aria-label="Signed in" />}
                {switching === org.slug && (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" aria-label="Switching" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

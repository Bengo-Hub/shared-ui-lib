// node --test src/components/account-panel/org-switcher-model.test.ts
// The token below is a fake fixture value. secret-scan:allow
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ANY_SERVICE,
  fetchSwitchableOrganisations,
  shouldShowOrgSwitcher,
  switchableOrganisations,
  type SwitchableOrganisation,
} from './org-switcher-model.ts';

const loft: SwitchableOrganisation = { id: '1', name: 'Urban Loft', slug: 'urban-loft', services: ['pos', 'inventory', 'treasury'] };
const nook: SwitchableOrganisation = { id: '2', name: 'The Nook', slug: 'the-nook', services: ['treasury'] };

test('an app only one organisation uses shows no switcher', () => {
  const pos = switchableOrganisations([loft, nook], 'pos');
  assert.deepEqual(pos.map((o) => o.slug), ['urban-loft']);
  assert.equal(shouldShowOrgSwitcher(pos), false);
});

test('an app both organisations use lists both', () => {
  const treasury = switchableOrganisations([loft, nook], 'Treasury');
  assert.deepEqual(treasury.map((o) => o.slug), ['urban-loft', 'the-nook']);
  assert.equal(shouldShowOrgSwitcher(treasury), true);
});

test('never-gated and unknown organisations are kept; duplicates and empty slugs are dropped', () => {
  const platform = { id: '3', name: 'Codevertex', slug: 'codevertex', services: null, all_services: true };
  const unknown = { id: '4', name: 'Flaky', slug: 'flaky', services: null };
  const none = { id: '5', name: 'Bare', slug: 'bare', services: [] };
  const got = switchableOrganisations([platform, unknown, none, { ...nook }, nook, { ...loft, slug: '' }], 'pos');
  assert.deepEqual(got.map((o) => o.slug), ['codevertex', 'flaky']);
});

test('fetch sends the bearer token and service, and filters what an older auth-api sends', async () => {
  let seen: { url: string; auth: string | null } | undefined;
  const fakeFetch = (async (url: string, init?: RequestInit) => {
    seen = { url, auth: new Headers(init?.headers).get('Authorization') };
    return new Response(JSON.stringify({ tenants: [loft, nook] }), { status: 200 });
  }) as unknown as typeof fetch;
  const got = await fetchSwitchableOrganisations(
    { authApiBase: 'https://sso.example.test/', getAccessToken: async () => 'fake-token', service: 'pos' },
    fakeFetch,
  );
  assert.equal(seen?.url, 'https://sso.example.test/api/v1/auth/me/memberships?service=pos');
  assert.equal(seen?.auth, 'Bearer fake-token');
  assert.deepEqual(got.map((o) => o.slug), ['urban-loft']);
});

test('cookie mode sends the session cookie and no bearer token', async () => {
  let seen: { auth: string | null; credentials?: RequestCredentials } | undefined;
  const fakeFetch = (async (_url: string, init?: RequestInit) => {
    seen = { auth: new Headers(init?.headers).get('Authorization'), credentials: init?.credentials };
    return new Response(JSON.stringify({ tenants: [loft, nook] }), { status: 200 });
  }) as unknown as typeof fetch;
  const got = await fetchSwitchableOrganisations(
    { authApiBase: 'https://sso.example.test', withCredentials: true, service: '*' },
    fakeFetch,
  );
  assert.equal(seen?.auth, null);
  assert.equal(seen?.credentials, 'include');
  assert.deepEqual(got.map((o) => o.slug), ['urban-loft', 'the-nook']);
});

test('no token means no list and no request; a failed request throws', async () => {
  let calls = 0;
  const failing = (async () => {
    calls++;
    return new Response('no', { status: 500 });
  }) as unknown as typeof fetch;
  const source = { authApiBase: 'https://sso.example.test', service: 'pos' };
  assert.deepEqual(await fetchSwitchableOrganisations({ ...source, getAccessToken: () => null }, failing), []);
  assert.equal(calls, 0);
  await assert.rejects(fetchSwitchableOrganisations({ ...source, getAccessToken: () => 't' }, failing));
});

test('a platform-wide app (service "*") keeps every organisation, whatever its plan', () => {
  const bare = { id: '5', name: 'Bare', slug: 'bare', services: [] };
  assert.deepEqual(switchableOrganisations([loft, nook, bare], ANY_SERVICE).map((o) => o.slug), ['urban-loft', 'the-nook', 'bare']);
});

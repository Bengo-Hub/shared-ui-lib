import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseOutletBrands, withOutletBrand } from './outlet-brand-model.ts';

const tenant = {
  id: 't',
  slug: 'cafe',
  name: 'Loft Cafe Limited',
  orgName: 'Loft Cafe',
  logoUrl: 'https://x/loft.png',
  logoDarkUrl: 'https://x/loft-dark.png',
  primaryColor: '#111111',
  secondaryColor: '#222222',
  contactEmail: 'loft@x.com',
  serviceBranding: { pos: { name: 'Loft Till' } },
};

test('an outlet with its own brand replaces the tenant look', () => {
  const got = withOutletBrand(tenant, {
    name: 'The Nest',
    logo_url: 'https://x/nest.png',
    colors: { primary: '#333333', secondary: '#444444' },
    contact_email: 'nest@x.com',
  });
  assert.equal(got.name, 'The Nest');
  assert.equal(got.orgName, 'The Nest');
  assert.equal(got.logoUrl, 'https://x/nest.png');
  assert.equal(got.logoDarkUrl, null, 'the tenant dark logo must not show for the outlet');
  assert.equal(got.serviceBranding, undefined, 'the tenant app names must not show for the outlet');
  assert.equal(got.primaryColor, '#333333');
  assert.equal(got.secondaryColor, '#444444');
  assert.equal(got.contactEmail, 'nest@x.com');
  assert.equal(got.id, 't');
});

test('an outlet without its own brand keeps the tenant look', () => {
  // auth-api answers with the tenant's own values for it.
  const got = withOutletBrand(tenant, { name: 'Loft Cafe Limited', logo_url: 'https://x/loft.png', colors: { primary: '#111111' } });
  assert.deepEqual(got, tenant);
  assert.equal(withOutletBrand(tenant, undefined), tenant);
});

test('an outlet with only colours keeps the tenant logo and name', () => {
  const got = withOutletBrand(tenant, { name: 'Loft Cafe Limited', colors: { primary: '#555555' } });
  assert.equal(got.logoUrl, tenant.logoUrl);
  assert.equal(got.logoDarkUrl, tenant.logoDarkUrl);
  assert.equal(got.orgName, tenant.orgName);
  assert.equal(got.primaryColor, '#555555');
});

test('reads the outlets response in each shape', () => {
  const row = { id: 'o1', effective_brand: { name: 'A' } };
  assert.deepEqual(parseOutletBrands([row, { id: 'o2' }]), { o1: { name: 'A' } });
  assert.deepEqual(parseOutletBrands({ data: [row] }), { o1: { name: 'A' } });
  assert.deepEqual(parseOutletBrands({ outlets: [row] }), { o1: { name: 'A' } });
  assert.deepEqual(parseOutletBrands(null), {});
});

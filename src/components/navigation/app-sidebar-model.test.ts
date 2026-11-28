// node --test src/components/navigation/app-sidebar-model.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  brandInitials,
  isSidebarItemActive,
  isSidebarItemVisible,
  sidebarBadgeText,
  sidebarUserInitial,
  visibleSidebarGroups,
} from './app-sidebar-model.ts';

test('active: exact items match only their own path', () => {
  assert.equal(isSidebarItemActive({ href: '/acme', exact: true }, '/acme'), true);
  assert.equal(isSidebarItemActive({ href: '/acme', exact: true }, '/acme/'), true);
  assert.equal(isSidebarItemActive({ href: '/acme', exact: true }, '/acme/invoices'), false);
});

test('active: prefix items match sub-routes, not siblings sharing a prefix', () => {
  const item = { href: '/acme/invoices' };
  assert.equal(isSidebarItemActive(item, '/acme/invoices'), true);
  assert.equal(isSidebarItemActive(item, '/acme/invoices/42'), true);
  assert.equal(isSidebarItemActive(item, '/acme/invoices-archive'), false);
  assert.equal(isSidebarItemActive(item, '/acme/invoices?page=2'), true);
});

test('active: query strings on the href are ignored, external links never match', () => {
  assert.equal(isSidebarItemActive({ href: '/acme/ledger?view=tb' }, '/acme/ledger'), true);
  assert.equal(isSidebarItemActive({ href: 'https://docs.example.com/acme' }, '/acme'), false);
  assert.equal(isSidebarItemActive({ href: '/acme' }, null), false);
  assert.equal(isSidebarItemActive({ href: '/' }, '/anything'), false);
});

test('visibility: hidden wins, permission needs any code approved', () => {
  const can = (p: string) => p === 'pos.sales.view';
  assert.equal(isSidebarItemVisible({ href: '/a', hidden: true }, can), false);
  assert.equal(isSidebarItemVisible({ href: '/a', permission: 'pos.sales.view' }, can), true);
  assert.equal(isSidebarItemVisible({ href: '/a', permission: ['x', 'pos.sales.view'] }, can), true);
  assert.equal(isSidebarItemVisible({ href: '/a', permission: 'x' }, can), false);
  // Without a `can` function the app has filtered already, so the item shows.
  assert.equal(isSidebarItemVisible({ href: '/a', permission: 'x' }), true);
});

test('groups: empty and hidden groups drop out', () => {
  const groups = visibleSidebarGroups(
    [
      { label: 'Overview', items: [{ href: '/a' }] },
      { label: 'Money', items: [{ href: '/b', permission: 'nope' }] },
      { label: 'Gone', hidden: true, items: [{ href: '/c' }] },
    ],
    () => false,
  );
  assert.deepEqual(groups.map((g) => g.label), ['Overview']);
});

test('badge text', () => {
  assert.equal(sidebarBadgeText(0), null);
  assert.equal(sidebarBadgeText(undefined), null);
  assert.equal(sidebarBadgeText(7), '7');
  assert.equal(sidebarBadgeText(120), '99+');
  assert.equal(sidebarBadgeText('New'), 'New');
});

test('initials', () => {
  assert.equal(sidebarUserInitial({ name: 'wanjiru k', email: 'x@y.z' }), 'W');
  assert.equal(sidebarUserInitial({ email: 'ops@example.com' }), 'O');
  assert.equal(sidebarUserInitial(null), '?');
  assert.equal(brandInitials('Small Steps Cosmetics'), 'SS');
  assert.equal(brandInitials('acme'), 'AC');
  assert.equal(brandInitials(''), '');
});

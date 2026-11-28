# Navigation

## AppSidebar

The one app sidebar for every Codevertex UI. It takes labelled, foldable groups (the treasury-ui
and pos-ui model) and a brand header with an account card (the hadia-ui staff console model). From
1024px it sits sticky beside the page and folds to a 72px icon rail; below that it is a slide-in
drawer. Colours come from theme tokens, so the tenant colour set by `TenantBrandingProvider` and
the app's dark mode apply on their own. It renders only what the app passes; it fetches nothing.

Import `TenantAppSidebar` from `@bengo-hub/shared-ui-lib/tenant` (the same subpath as the
provider) to get the tenant's logo and name filled in, or `AppSidebar` from
`@bengo-hub/shared-ui-lib/navigation` (or the package root) and pass `brand` yourself.

```tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useTheme } from 'next-themes';
import { LayoutDashboard, Wallet, Settings } from 'lucide-react';
import { TenantAppSidebar } from '@bengo-hub/shared-ui-lib/tenant';
import { AppSidebarMenuButton, type AppSidebarGroup } from '@bengo-hub/shared-ui-lib/navigation';
import { FeatureLock } from '@bengo-hub/shared-ui-lib/subscription';

export function Shell({ orgSlug, children }: { orgSlug: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const can = (p: string) => !!user?.permissions?.includes(p);

  const groups: AppSidebarGroup[] = [
    { label: 'Overview', items: [{ href: `/${orgSlug}`, label: 'Dashboard', icon: LayoutDashboard, exact: true }] },
    {
      label: 'Money',
      items: [
        { href: `/${orgSlug}/payouts`, label: 'Payouts', icon: Wallet, badge: 3, permission: 'treasury.payouts.view' },
        { href: `/${orgSlug}/escrow`, label: 'Escrow', icon: Wallet, feature: 'escrow_management' },
        { href: `/${orgSlug}/forecast`, label: 'Forecast', icon: Wallet, soon: true },
      ],
    },
    { label: 'Settings', items: [{ href: `/${orgSlug}/settings`, label: 'Settings', icon: Settings }] },
  ];

  return (
    <div className="flex min-h-dvh bg-background">
      <TenantAppSidebar
        id="app-sidebar"
        appName="Treasury"
        brand={{ href: `/${orgSlug}`, badge: user?.isStaff ? 'Staff' : undefined }}
        groups={groups}
        pathname={pathname}
        can={can}
        renderFeatureLock={(feature, node) => <FeatureLock feature={feature} mode="badge">{node}</FeatureLock>}
        LinkComponent={Link}
        user={{ name: user?.fullName, email: user?.email }}
        onSignOut={() => logout()}
        theme={{ isDark: resolvedTheme === 'dark', onToggle: () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark') }}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        mobileOpen={open}
        onMobileOpenChange={setOpen}
      />
      <div className="min-w-0 flex-1">
        <header className="flex h-14 items-center border-b border-border px-4 lg:hidden">
          <AppSidebarMenuButton open={open} onOpenChange={setOpen} controls="app-sidebar" />
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
```

Notes:

- Item fields: `href`, `label`, `icon`, `badge` (number or text), `soon`, `permission` (checked
  with `can`), `hidden`, `exact`, `feature`, `title`, `external`. Groups: `label`, `items`,
  `collapsible` (default true when labelled), `defaultOpen`, `hidden`. A group holding the active
  page always opens.
- Active rule: exact items match their own path only; others also match sub-routes. Pass
  `isActive(item, pathname)` to override.
- Pass `FeatureLock` through `renderFeatureLock` from the app rather than relying on the sidebar
  to import it, so it reads the app's own `SubscriptionProvider` (each subpath bundles its own
  copy of a context).
- `theme` left out uses the built-in toggle (the `dark` class on `<html>`, stored under `theme`);
  `theme={false}` hides it.
- Tailwind must scan the package: `@source "../../node_modules/@bengo-hub/shared-ui-lib/dist";`.

## TenantLogo

One logo standard for sidebars and top navs, after hadia-ui: a plain `<img>` with a fixed height
per slot and `w-auto`, capped at `maxWidth` (180px) with `object-contain`.

| size      | height        | use                         |
|-----------|---------------|-----------------------------|
| `sidebar` | 40px          | AppSidebar header           |
| `topnav`  | 32px          | app top bars and headers    |
| `mark`    | 32px square   | collapsed rail, tight spots |

`darkLogoUrl` (from `tenant.logoDarkUrl`) shows under `.dark`. A missing or broken logo falls
back to the tenant's initials on a primary tile. `showName="auto"` puts the name beside a square
mark and hides it next to a wide wordmark.

```tsx
const { tenant } = useTenantBranding();
<TenantLogo size="topnav" name={tenant?.name ?? ''} logoUrl={tenant?.logoUrl} darkLogoUrl={tenant?.logoDarkUrl} />
```

## MobileBottomNav

App-style bottom bar for phones; its "More" tab can open the AppSidebar drawer
(`onOpenMore={() => setOpen(true)}`).

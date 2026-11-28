import * as react_jsx_runtime from 'react/jsx-runtime';

/**
 * Logo slots, each a fixed height (the hadia-ui standard: `<img class="w-auto h-10">` in the
 * sidebar header, `h-8` in the top bar). Width follows the image up to `maxWidth`, so a wide
 * wordmark never overflows and a tall mark never shrinks to nothing.
 *  - "sidebar": 40px high (AppSidebar header)
 *  - "topnav":  32px high (app top bars and headers)
 *  - "mark":    32px square (collapsed rail, avatars, tight spots)
 */
type TenantLogoSize = 'sidebar' | 'topnav' | 'mark';
interface TenantLogoProps {
    /** Tenant name: the image's alt text, the wordmark text and the source of the fallback initials. */
    name: string;
    logoUrl?: string | null;
    /** Reverse logo for dark mode (shown under `.dark`). Falls back to `logoUrl` when missing or broken. */
    darkLogoUrl?: string | null;
    /** Square mark used by the "mark" size when `logoUrl` is a wide wordmark. */
    iconUrl?: string | null;
    size?: TenantLogoSize;
    /**
     * Show the name beside the image. "auto" (default) shows it only when the logo is roughly square
     * (a mark that does not spell the name) or when there is no logo at all. `true`/`false` force it.
     */
    showName?: 'auto' | boolean;
    /** Small pill after the name/logo, e.g. "Staff". */
    badge?: string;
    /** Width cap in px for the image (default 180). */
    maxWidth?: number;
    /** Eager-load the image (above-the-fold headers). */
    priority?: boolean;
    className?: string;
    nameClassName?: string;
}
/**
 * TenantLogo: one consistent way to show a tenant's logo in every app header, sidebar and top nav.
 * Plain `<img>` (no image optimiser, works anywhere), fixed height per slot, `w-auto` with a
 * max width and `object-contain`; an optional reverse file for dark mode; the tenant's initials on
 * a primary-colour tile when the logo is missing or fails to load.
 */
declare function TenantLogo({ name, logoUrl, darkLogoUrl, iconUrl, size, showName, badge, maxWidth, priority, className, nameClassName, }: TenantLogoProps): react_jsx_runtime.JSX.Element;

export { TenantLogo as T, type TenantLogoProps as a, type TenantLogoSize as b };

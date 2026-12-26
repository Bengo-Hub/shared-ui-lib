import { T as TenantBrand } from '../../tenant-api-DRzaCE8l.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import '../../service-name-0V_rOWyS.cjs';

/**
 * The year-in-review contract, mirroring Go `github.com/Bengo-Hub/httpware/recap` (contract 1).
 * Every service serves its recap in this shape, so one viewer shows any of them.
 */
type RecapScope = 'business' | 'outlet' | 'staff' | 'customer' | 'guest' | 'host' | 'giver' | 'resident';
type RecapCardKind = 'stat' | 'top_list' | 'peak' | 'growth' | 'milestone';
interface RecapItem {
    label: string;
    value: number;
    unit?: string;
    person?: boolean;
}
interface RecapCard {
    kind: RecapCardKind;
    key: string;
    source: string;
    title: string;
    value: number;
    unit?: string;
    display: string;
    label?: string;
    compare?: number;
    change_pct?: number;
    items?: RecapItem[];
    caption?: string;
}
interface RecapMissingSource {
    source: string;
    reason: 'not_on_plan' | 'unavailable' | 'no_activity' | string;
}
interface Recap {
    contract: number;
    scope: RecapScope;
    subject_id?: string;
    year: number;
    label: string;
    locale: 'en' | 'sw' | string;
    timezone: string;
    period_from: string;
    period_to: string;
    covered_to: string;
    final: boolean;
    computed_at: string;
    version: number;
    sources: string[];
    missing?: RecapMissingSource[];
    cards: RecapCard[];
}
/** Colours for a recap, normally the tenant's brand colours (hex). */
interface RecapTheme {
    /** Main background colour (the tenant's primary colour). */
    primary: string;
    /** Second colour used on alternate cards. Defaults to a near-black. */
    secondary?: string;
    /** Third colour for highlights. Defaults to the primary colour. */
    accent?: string;
}
/** Who and what the cards are branded with. */
interface RecapBrand {
    /** The business name shown on every card. */
    name: string;
    /** Logo URL; drawn on exported images when it loads in time, skipped otherwise. */
    logoUrl?: string | null;
    theme: RecapTheme;
}

/** Interface words of the viewer, so a host can translate them. */
interface RecapLabels {
    title: string;
    loading: string;
    yearSoFar: string;
    final: string;
    to: string;
    share: string;
    download: string;
    close: string;
    next: string;
    previous: string;
    pause: string;
    play: string;
    refresh: string;
    refreshing: string;
    retry: string;
    loadFailed: string;
    empty: string;
    open: string;
    ready: (label: string, year: number) => string;
    missing: (sources: string) => string;
    updated: (when: string) => string;
    /** The main action everywhere: opens the story. */
    playYear: string;
    /** The page and spotlight headline. */
    heroTitle: (year: number) => string;
    /** One line under the spotlight headline. */
    spotlightBody: string;
    notNow: string;
    /** The banner's link to the full page. */
    seeAll: string;
    /** Heading of the page's card list. */
    highlights: string;
    /** Nav badge while the season runs and the page has not been visited. */
    badgeNew: string;
    /** Change against last year on a growth tile, e.g. "12% up on last year". */
    change: (pct: number) => string;
    emptyTitle: (year: number) => string;
}
/** The viewer's words for a locale ("sw" or English), with any host overrides laid over. */
declare function recapLabels(locale?: string, overrides?: Partial<RecapLabels>): RecapLabels;
/** "1 Jan 2026 to 24 Dec 2026", in the recap's own timezone. */
declare function periodText(r: Pick<Recap, 'period_from' | 'covered_to' | 'timezone' | 'locale'>, labels: RecapLabels): string;
/** The status line of a recap: its dates and whether the numbers can still change. */
declare function statusText(r: Recap, labels: RecapLabels): string;
/** WCAG relative luminance of a hex colour (0 dark to 1 light); an unreadable value counts as dark. */
declare function luminance(hex: string): number;
/** Black or white text, whichever reads better on the background. */
declare function textOn(bg: string): '#111111' | '#ffffff';
/** Solid background and text colours of the card at index (no gradients, per the UI policy). */
declare function cardColours(theme: RecapTheme, index: number): {
    bg: string;
    fg: string;
};
/** The cards to show, in order, with anything unusable (no title and no value) left out. */
declare function visibleCards(r: Recap | null | undefined): RecapCard[];
/** Clamp a story position into range. */
declare function clampIndex(i: number, count: number): number;
/** Split text into lines no wider than maxWidth, using the given measure (canvas measureText). */
declare function wrapText(text: string, maxWidth: number, measure: (s: string) => number, maxLines?: number): string[];
/** A file name for an exported card: "urban-loft-2026-revenue.png". */
declare function cardFileName(brandName: string, year: number, key: string): string;
/** The dismiss key of the launcher banner for one year and one app. */
declare function launcherDismissKey(appKey: string, year: number): string;
/** Set once the one-time spotlight was shown for that app and year. */
declare function spotlightSeenKey(appKey: string, year: number): string;
/** Set once the person opened the recap page or the story for that app and year. */
declare function recapSeenKey(appKey: string, year: number): string;
/**
 * The year a recap season promotes on this date, or null outside it. The default season is the
 * services' default (httpware recap: provisional from 1 December, launcher until 31 January):
 * December promotes its own year, January the year before.
 */
declare function recapSeasonYear(now?: Date, untilMonth?: number, untilDay?: number): number | null;
/**
 * Up to n cards for a teaser row: the plain figures first (stat, growth), then peaks and
 * milestones, never a top list (it needs room). Keeps the service's order within each group.
 */
declare function teaserCards(r: Recap | null | undefined, n?: number): RecapCard[];
/** The window event writeFlag fires, so views already on screen (the nav badge) update in the same tab. */
declare const RECAP_FLAG_EVENT = "recap-flag";
/** Reads a stored flag; private mode or no window reads as unset unless this page wrote it. */
declare function readFlag(key: string): boolean;
/** Stores a flag and tells this tab's listeners; private mode forgets it on reload. */
declare function writeFlag(key: string): void;
/**
 * Calls listener when a recap flag changes: written in this tab (RECAP_FLAG_EVENT) or in
 * another tab (the storage event). Returns the unsubscribe; a no-op without a window.
 */
declare function subscribeRecapFlags(listener: () => void): () => void;

/**
 * The recap branding of a tenant from shared-ui-lib's tenant branding (useTenantBranding),
 * so every app brands its year in review the same way. fallbackPrimary is the app's own
 * neutral default colour, used only when the tenant has none.
 */
declare function recapBrandFromTenant(tenant: TenantBrand | null | undefined, fallbackPrimary?: string): RecapBrand;

/** A recap the service is still computing: it answered 202 and queued the work. */
interface RecapComputing {
    status: 'computing';
}
/** What a recap endpoint returns once read: a recap, "computing", or nothing (204, out of season, no activity). */
type RecapResult = Recap | RecapComputing | null;
declare function isRecapComputing(r: RecapResult | undefined): r is RecapComputing;
/** The recap inside a result, or null. */
declare function asRecap(r: RecapResult | undefined): Recap | null;
/** Reads a recap endpoint's body: an empty 204 body or anything without cards is no recap. */
declare function normaliseRecapResult(data: unknown): RecapResult;
/** The most polls an app makes while one recap computes. */
declare const RECAP_MAX_POLLS = 8;
/**
 * The wait before poll number `polls` (0 for the first) while a recap computes: 5 s, 10 s,
 * 20 s, then 40 s, and false after RECAP_MAX_POLLS, so a slow or failed compute never turns
 * into a request flood. Use it as react-query's refetchInterval.
 */
declare function recapPollDelay(polls: number): number | false;

/** Story size (WhatsApp Status, Instagram Stories). */
declare const RECAP_IMAGE_WIDTH = 1080;
declare const RECAP_IMAGE_HEIGHT = 1920;
/**
 * Paints one recap card on a canvas context sized RECAP_IMAGE_WIDTH x RECAP_IMAGE_HEIGHT.
 * Solid colours only; the business name and status line on every card, so a shared image
 * always says whose year it is and which dates it covers.
 */
declare function paintRecapCard(ctx: CanvasRenderingContext2D, recap: Recap, card: RecapCard, index: number, brand: RecapBrand, labels: RecapLabels, logo: HTMLImageElement | null): void;
/**
 * Draws a card into a PNG. Resolves null when the browser cannot draw (no canvas, or the
 * logo tainted the canvas), so the caller can fall back to sharing the link instead.
 */
declare function renderRecapCardPng(recap: Recap, card: RecapCard, index: number, brand: RecapBrand, labels: RecapLabels): Promise<Blob | null>;

/** What happened when a card was shared. */
type RecapShareResult = 'shared' | 'downloaded' | 'cancelled' | 'failed';
/**
 * Shares an exported card image through the phone's share sheet (WhatsApp Status, Instagram),
 * or downloads it where the browser cannot share files. A user closing the sheet is
 * "cancelled", never an error.
 */
declare function shareRecapImage(blob: Blob, fileName: string, opts?: {
    title?: string;
    text?: string;
    url?: string;
}): Promise<RecapShareResult>;
/** Saves a blob as a file through a temporary link. */
declare function downloadBlob(blob: Blob, fileName: string): boolean;

/** The on-screen face of one recap card; the exported image mirrors this layout. */
declare function RecapCardFace({ recap, card, brand }: {
    recap: Recap;
    card: RecapCard;
    brand: RecapBrand;
}): react_jsx_runtime.JSX.Element;

interface RecapStoryProps {
    recap: Recap;
    brand: RecapBrand;
    /** Show as a full-screen dialog (default) or inline in the page (public recap pages). */
    inline?: boolean;
    /** Called when the dialog closes (Escape, the close button). */
    onClose?: () => void;
    /** Milliseconds per card while playing; 0 never advances on its own. Default 6000. */
    autoAdvanceMs?: number;
    startIndex?: number;
    labels?: Partial<RecapLabels>;
    /** Link added to the share sheet next to the image (a public recap page). */
    shareUrl?: string;
    onShareResult?: (result: RecapShareResult, cardKey: string) => void;
}
/**
 * A year in review as a story: one card at a time, tap or arrow keys to move, swipe on phones,
 * and a Share button that turns the card into an image for WhatsApp Status or Instagram.
 * With reduced motion it never advances on its own.
 */
declare function RecapStory({ recap, brand, inline, onClose, autoAdvanceMs, startIndex, labels: labelOverrides, shareUrl, onShareResult, }: RecapStoryProps): react_jsx_runtime.JSX.Element;

interface RecapPanelProps {
    recap?: Recap | null;
    brand: RecapBrand;
    loading?: boolean;
    error?: unknown;
    onRetry?: () => void;
    /** Asks the service to compute the recap again (it queues; the button shows progress). */
    onRefresh?: () => void;
    refreshing?: boolean;
    /** Years the user can pick; the host loads the chosen year. */
    years?: number[];
    year?: number;
    onYearChange?: (year: number) => void;
    /** Display names of services for the "not included" note (e.g. { treasury: "Books" }). */
    sourceNames?: Record<string, string>;
    labels?: Partial<RecapLabels>;
    storyProps?: Partial<Pick<RecapStoryProps, 'autoAdvanceMs' | 'shareUrl' | 'onShareResult'>>;
    /** Same key as the app's RecapLauncher and nav badge: opening the page clears the "New" badge. */
    appKey?: string;
    className?: string;
}
/**
 * The Year in Review page. Read like an F: the headline and the main action on the first line
 * of a brand-coloured hero, the three headline figures on the second, then the rest of the
 * highlights in a column to scan down. Loading, error, empty and refresh states are built in;
 * hosts pass their query state in.
 */
declare function RecapPanel({ recap, brand, loading, error, onRetry, onRefresh, refreshing, years, year, onYearChange, sourceNames, labels: labelOverrides, storyProps, appKey, className, }: RecapPanelProps): react_jsx_runtime.JSX.Element;

interface RecapLauncherProps {
    /** The recap of the year the service promotes now (its launcher year); null hides everything. */
    recap?: Recap | null;
    brand: RecapBrand;
    /** Keeps the dismissal and the spotlight per app, e.g. "pos" or "treasury". */
    appKey: string;
    /** The app's Year in Review page; adds a "See every highlight" link. */
    href?: string;
    /**
     * Opens a one-time dialog the first time the person lands here in the season (default true).
     * Put the launcher on the app's home page only, so the dialog never interrupts a task.
     */
    spotlight?: boolean;
    /** Milliseconds before the spotlight opens, so the page paints first. Default 900. */
    spotlightDelayMs?: number;
    labels?: Partial<RecapLabels>;
    storyProps?: Partial<Pick<RecapStoryProps, 'autoAdvanceMs' | 'shareUrl' | 'onShareResult'>>;
    className?: string;
}
/**
 * The season's way in, for the top of an app's home page (the first line a person reads):
 * a brand-coloured banner with the year's headline figures and a Play button. Closing it
 * leaves a small chip in its place, so the recap is never more than one click away while the
 * season runs. The first visit in the season also opens a one-time spotlight dialog.
 */
declare function RecapLauncher({ recap, brand, appKey, href, spotlight, spotlightDelayMs, labels: labelOverrides, storyProps, className, }: RecapLauncherProps): react_jsx_runtime.JSX.Element | null;
interface RecapSpotlightProps {
    recap: Recap;
    brand: RecapBrand;
    labels: RecapLabels;
    onPlay: () => void;
    onClose: () => void;
}
/**
 * The one-time "your year is ready" dialog: full screen on a phone, centred over a dimmed page
 * on a desktop. Escape or "Not now" closes it; RecapLauncher shows it once per app and year.
 */
declare function RecapSpotlight({ recap, brand, labels, onPlay, onClose }: RecapSpotlightProps): react_jsx_runtime.JSX.Element;

/**
 * The year set very large at the right edge of a brand surface, cropped by it. It is the one
 * bold element of the recap surfaces; everything around it stays quiet. Decorative only.
 */
declare function RecapYearMark({ year, fg, className }: {
    year: number;
    fg: string;
    className?: string;
}): react_jsx_runtime.JSX.Element;
/**
 * A row of headline figures on a brand surface: the number large, what it counts small under it.
 * Used by the page hero, the dashboard banner and the spotlight, so the first numbers a person
 * sees are always the same ones.
 */
declare function RecapTeasers({ cards, fg, size }: {
    cards: RecapCard[];
    fg: string;
    size?: 'sm' | 'md';
}): react_jsx_runtime.JSX.Element | null;

/**
 * The recap year while the season runs (December for the running year, January for the year
 * just closed), else null. Sidebars use it to lift the Year in Review item into their first
 * group for the season. Read after mount, so server and client render the same first frame.
 */
declare function useRecapSeason(now?: Date): number | null;
/**
 * The nav item's badge for the app's Year in Review page: "New" while the season runs
 * (1 December to 31 January by default) until the person opens the page or plays the story,
 * then nothing. Pass the result as the sidebar item's badge. Read after mount, so server and
 * client render the same first frame, and read again whenever a recap flag changes, so the
 * badge clears the moment the page or story is opened, in this tab or another.
 */
declare function useRecapNavBadge(appKey: string, locale?: string, now?: Date): string | undefined;

export { RECAP_FLAG_EVENT, RECAP_IMAGE_HEIGHT, RECAP_IMAGE_WIDTH, RECAP_MAX_POLLS, type Recap, type RecapBrand, type RecapCard, RecapCardFace, type RecapCardKind, type RecapComputing, type RecapItem, type RecapLabels, RecapLauncher, type RecapLauncherProps, type RecapMissingSource, RecapPanel, type RecapPanelProps, type RecapResult, type RecapScope, type RecapShareResult, RecapSpotlight, type RecapSpotlightProps, RecapStory, type RecapStoryProps, RecapTeasers, type RecapTheme, RecapYearMark, asRecap, cardColours, cardFileName, clampIndex, downloadBlob, isRecapComputing, launcherDismissKey, luminance, normaliseRecapResult, paintRecapCard, periodText, readFlag, recapBrandFromTenant, recapLabels, recapPollDelay, recapSeasonYear, recapSeenKey, renderRecapCardPng, shareRecapImage, spotlightSeenKey, statusText, subscribeRecapFlags, teaserCards, textOn, useRecapNavBadge, useRecapSeason, visibleCards, wrapText, writeFlag };

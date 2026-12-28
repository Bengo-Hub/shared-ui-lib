'use strict';

var react = require('react');
var reactQuery = require('@tanstack/react-query');
var jsxRuntime = require('react/jsx-runtime');

// src/components/tenant/kv-cache.ts
function kvKey(dataset, tenantId, outletId) {
  return outletId ? `${dataset}:${tenantId}:${outletId}` : `${dataset}:${tenantId}`;
}
var DB_NAME = "shared-ui-lib-kv-cache";
var STORE_NAME = "kv";
var DB_VERSION = 1;
function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function nativeGetKV(key) {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result?.data ?? void 0);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return void 0;
  }
}
async function nativeSetKV(key, tenantId, data) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({ key, tenant_id: tenantId, data, cached_at: (/* @__PURE__ */ new Date()).toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
  }
}
var defaultTenantCacheAdapter = {
  getKV: nativeGetKV,
  setKV: nativeSetKV
};

// src/components/branding/service-name.ts
var SHORT_NAME_MAX = 12;
var LEADING_WORDS = /* @__PURE__ */ new Set([
  // English articles and demonstratives
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  // Swahili has no articles; these are its demonstratives (this/that/those) across noun classes
  "huyu",
  "huyo",
  "yule",
  "hawa",
  "hao",
  "wale",
  "hii",
  "hiyo",
  "ile",
  "hizi",
  "hizo",
  "zile",
  "huu",
  "huo",
  "ule",
  "hiki",
  "hicho",
  "kile",
  "hivi",
  "hivyo",
  "hili",
  "hilo",
  "lile",
  "hayo",
  "yale",
  // French, Spanish, Italian, Portuguese
  "le",
  "la",
  "les",
  "un",
  "une",
  "des",
  "du",
  "el",
  "los",
  "las",
  "una",
  "unos",
  "unas",
  "il",
  "lo",
  "gli",
  "uno",
  "o",
  "os",
  "as",
  "um",
  "uma",
  // German, Dutch
  "der",
  "die",
  "das",
  "ein",
  "eine",
  "de",
  "het",
  "een",
  // Arabic definite article as written in Latin script
  "al"
]);
var clean = (s) => typeof s === "string" ? s.trim() : "";
function serviceBrandingMap(metadata) {
  const all = metadata?.service_branding;
  return all && typeof all === "object" ? all : void 0;
}
function serviceBrandingEntry(metadata, service) {
  const entry = serviceBrandingMap(metadata)?.[service];
  return entry && typeof entry === "object" ? entry : null;
}
function tenantBrandWord(tenantName) {
  const words = clean(tenantName).split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length > 1 && LEADING_WORDS.has(words[0].toLowerCase())) {
    return `${words[0]} ${words[1]}`;
  }
  return words[0];
}
function serviceAppName(tenantName, service, fallback, custom) {
  const own = clean(custom?.name);
  if (own) return own;
  const word = tenantBrandWord(tenantName) || clean(fallback);
  if (!word || word.toLowerCase() === service.trim().toLowerCase()) return service;
  return `${word} ${service}`;
}
function serviceShortName(tenantName, service, fallback, custom) {
  const short = clean(custom?.short_name);
  if (short) return short;
  const own = clean(custom?.name);
  if (own) return own.length <= SHORT_NAME_MAX ? own : own.split(/\s+/).slice(0, 2).join(" ");
  return serviceAppName(tenantName, service, fallback);
}
function serviceFullName(tenantName, service, fallback, custom) {
  const own = clean(custom?.name);
  if (own) return own;
  const business = clean(tenantName) || clean(fallback);
  return business ? `${business} ${service}` : service;
}

// src/components/tenant/tenant-api.ts
function serviceBrandingFor(brand, service) {
  const entry = brand?.serviceBranding?.[service];
  return entry && typeof entry === "object" ? entry : null;
}
function parseBrandFromTenant(t) {
  const meta = t.metadata || {};
  const logoUrl = t.logo_url ?? meta.logo_url ?? meta.logoUrl ?? null;
  const logoDarkUrl = t.logo_dark_url ?? meta.logo_dark_url ?? meta.logoDarkUrl ?? null;
  const primaryColor = t.brand_colors?.primary ?? (meta.primary_color ?? meta.primaryColor) ?? null;
  const secondaryColor = t.brand_colors?.secondary ?? (meta.secondary_color ?? meta.secondaryColor) ?? null;
  const orgName = meta.org_name ?? meta.orgName ?? t.name ?? "";
  const posScreensaverUrl = meta.pos_screensaver_url ?? null;
  return {
    id: t.id,
    name: t.name ?? "",
    slug: t.slug ?? "",
    logoUrl: typeof logoUrl === "string" ? logoUrl : null,
    logoDarkUrl: typeof logoDarkUrl === "string" && logoDarkUrl ? logoDarkUrl : null,
    primaryColor: typeof primaryColor === "string" ? primaryColor : null,
    secondaryColor: typeof secondaryColor === "string" ? secondaryColor : null,
    orgName: typeof orgName === "string" ? orgName : t.name ?? "",
    useCase: t.use_case ?? "other",
    posScreensaverUrl: typeof posScreensaverUrl === "string" ? posScreensaverUrl : null,
    contactEmail: typeof t.contact_email === "string" && t.contact_email ? t.contact_email : null,
    serviceBranding: serviceBrandingMap(t.metadata)
  };
}
async function cacheFirst(url, cacheKey, slug, parse, cache, onFresh) {
  const refresh = async () => {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(8e3) : void 0
    });
    if (!res.ok) return null;
    const value = parse(await res.json());
    await cache.setKV(cacheKey, slug, value).catch(() => {
    });
    return value;
  };
  try {
    const cached = await cache.getKV(cacheKey).catch(() => void 0);
    if (cached) {
      void refresh().then((fresh) => {
        if (fresh) onFresh?.(fresh);
      }).catch(() => {
      });
      return cached;
    }
    return await refresh();
  } catch {
    return await cache.getKV(cacheKey).catch(() => void 0) ?? null;
  }
}
async function fetchTenantBySlug(slug, authApiBase, cache = defaultTenantCacheAdapter, onFresh) {
  if (!slug) return null;
  return cacheFirst(
    `${authApiBase}/api/v1/tenants/by-slug/${encodeURIComponent(slug)}`,
    kvKey("tenant-brand", slug),
    slug,
    (body) => parseBrandFromTenant(body),
    cache,
    onFresh
  );
}

// src/components/tenant/outlet-brand-model.ts
function parseOutletBrands(body) {
  const wrapped = body;
  const list = Array.isArray(body) ? body : wrapped?.data ?? wrapped?.outlets;
  const out = {};
  if (!Array.isArray(list)) return out;
  for (const o of list) {
    if (o?.id && o.effective_brand) out[o.id] = o.effective_brand;
  }
  return out;
}
function withOutletBrand(tenant, outlet) {
  if (!outlet) return tenant;
  const ownLogo = !!outlet.logo_url && outlet.logo_url !== tenant.logoUrl;
  const ownName = !!outlet.name && outlet.name !== tenant.name;
  return {
    ...tenant,
    ...ownLogo && { logoUrl: outlet.logo_url, logoDarkUrl: null },
    ...ownName && { name: outlet.name, orgName: outlet.name, serviceBranding: void 0 },
    primaryColor: outlet.colors?.primary || tenant.primaryColor,
    secondaryColor: outlet.colors?.secondary || tenant.secondaryColor,
    ...outlet.contact_email && { contactEmail: outlet.contact_email }
  };
}

// src/components/tenant/outlet-brand.ts
async function fetchOutletBrands(slug, authApiBase, cache = defaultTenantCacheAdapter, onFresh) {
  if (!slug) return null;
  return cacheFirst(
    `${authApiBase}/api/v1/tenants/${encodeURIComponent(slug)}/outlets`,
    kvKey("outlet-brands", slug),
    slug,
    parseOutletBrands,
    cache,
    onFresh
  );
}
function useOutletBrand(tenant, options) {
  const { slug, authApiBase, cache } = options;
  const outletId = options.outletId && options.outletId !== "all" ? options.outletId : "";
  const queryClient = reactQuery.useQueryClient();
  const queryKey = react.useMemo(() => ["tenant", slug, "outlet-brands"], [slug]);
  const { data } = reactQuery.useQuery({
    queryKey,
    queryFn: () => fetchOutletBrands(slug, authApiBase, cache, (fresh) => {
      queryClient.setQueryData(queryKey, fresh);
    }),
    staleTime: 6 * 60 * 60 * 1e3,
    enabled: !!slug && !!outletId,
    retry: 1
  });
  const outlet = outletId ? data?.[outletId] : void 0;
  return react.useMemo(() => withOutletBrand(tenant, outlet), [tenant, outlet]);
}
function hexToRgbTriplet(hex) {
  const t = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(t)) return "107 42 27";
  return `${parseInt(t.slice(0, 2), 16)} ${parseInt(t.slice(2, 4), 16)} ${parseInt(t.slice(4, 6), 16)}`;
}
function hexToDarkRgbTriplet(hex) {
  const raw = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return "44 26 2";
  const r = parseInt(raw.slice(0, 2), 16) / 255;
  const g = parseInt(raw.slice(2, 4), 16) / 255;
  const b = parseInt(raw.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0;
  if (max !== mn) {
    const d = max - mn;
    h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) / 6 : max === g ? ((b - r) / d + 2) / 6 : ((r - g) / d + 4) / 6;
  }
  const s = 0.38, l = 0.07;
  const q = l * (1 + s) ;
  const p = 2 * l - q;
  const hue2rgb = (pp, qq, x) => {
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return pp + (qq - pp) * 6 * x;
    if (x < 0.5) return qq;
    if (x < 2 / 3) return pp + (qq - pp) * (2 / 3 - x) * 6;
    return pp;
  };
  return `${Math.round(hue2rgb(p, q, h + 1 / 3) * 255)} ${Math.round(hue2rgb(p, q, h) * 255)} ${Math.round(hue2rgb(p, q, h - 1 / 3) * 255)}`;
}
function hexToHslTriplet(hex) {
  const t = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(t)) return "24 91% 50%";
  const r = parseInt(t.slice(0, 2), 16) / 255;
  const g = parseInt(t.slice(2, 4), 16) / 255;
  const b = parseInt(t.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}
function readableForegroundHsl(hex) {
  const t = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(t)) return "0 0% 100%";
  const lin = (i) => {
    const c = parseInt(t.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4);
  const darkText = 0.012;
  const vsWhite = 1.05 / (L + 0.05);
  const vsDark = (L + 0.05) / (darkText + 0.05);
  return vsDark > vsWhite ? "0 0% 9%" : "0 0% 100%";
}
var TenantBrandingContext = react.createContext(void 0);
var FALLBACK_PRIMARY = "#6366f1";
var FALLBACK_SECONDARY = "#4f46e5";
function TenantBrandingProvider({
  children,
  slug,
  outletId,
  authApiBase,
  cache = defaultTenantCacheAdapter,
  defaultPrimaryColor = FALLBACK_PRIMARY,
  defaultSecondaryColor = FALLBACK_SECONDARY,
  applyCssVariables = true
}) {
  const DEFAULT_BRAND = react.useMemo(
    () => ({
      id: "",
      name: "",
      slug: "",
      logoUrl: null,
      primaryColor: defaultPrimaryColor,
      secondaryColor: defaultSecondaryColor,
      orgName: "",
      useCase: "general",
      posScreensaverUrl: null,
      contactEmail: null
    }),
    [defaultPrimaryColor, defaultSecondaryColor]
  );
  const queryClient = reactQuery.useQueryClient();
  const queryKey = react.useMemo(() => ["tenant", slug], [slug]);
  const { data: tenant, isLoading, error } = reactQuery.useQuery({
    queryKey,
    // A cache hit returns instantly (possibly stale — e.g. captured before this tenant's
    // logo/colors were ever set) and fires a background network refresh; onFresh pushes that
    // refreshed value straight into THIS query's cache so the UI actually updates once it
    // arrives, instead of the refresh only ever benefiting some future query call.
    queryFn: () => fetchTenantBySlug(slug, authApiBase, cache, (fresh) => {
      queryClient.setQueryData(queryKey, fresh);
    }),
    staleTime: 6 * 60 * 60 * 1e3,
    // 6 hours — aligned with JWT TTL
    enabled: !!slug,
    // Fail fast: fetchTenantBySlug already times out at 8s and returns null rather than
    // throwing, so retries mostly compound wait time with no benefit — one retry is enough
    // to ride out a single dropped request.
    retry: 1
  });
  const tenantBrand = react.useMemo(() => {
    if (tenant) return tenant;
    if (!isLoading && !tenant && slug) {
      return { ...DEFAULT_BRAND, slug, name: slug, orgName: slug };
    }
    return DEFAULT_BRAND;
  }, [tenant, isLoading, slug, DEFAULT_BRAND]);
  const effectiveBrand = useOutletBrand(tenantBrand, { slug, outletId, authApiBase, cache });
  react.useMemo(() => {
    if (!applyCssVariables) return;
    if (typeof window !== "undefined") {
      const primary = effectiveBrand?.primaryColor || DEFAULT_BRAND.primaryColor;
      const secondary = effectiveBrand?.secondaryColor || DEFAULT_BRAND.secondaryColor;
      const root = document.documentElement;
      root.style.setProperty("--tenant-primary", primary);
      root.style.setProperty("--tenant-secondary", secondary);
      if (effectiveBrand?.logoUrl) {
        root.style.setProperty("--tenant-logo-url", `url(${effectiveBrand.logoUrl})`);
      } else {
        root.style.removeProperty("--tenant-logo-url");
      }
      root.style.setProperty("--primary", hexToHslTriplet(primary));
      root.style.setProperty("--primary-foreground", readableForegroundHsl(primary));
      root.style.setProperty("--ring", hexToHslTriplet(primary));
      root.style.setProperty("--brand-primary", hexToRgbTriplet(primary));
      root.style.setProperty("--brand-emphasis", hexToRgbTriplet(secondary));
      root.style.setProperty("--brand-dark", hexToDarkRgbTriplet(primary));
      const hue = hexToHslTriplet(primary).split(" ")[0];
      root.style.setProperty("--primary-dark", `${hue} 68% 40%`);
    }
  }, [effectiveBrand, applyCssVariables, DEFAULT_BRAND]);
  const getServiceTitle = (appName, serviceKey) => {
    const custom = serviceKey ? serviceBrandingFor(effectiveBrand, serviceKey) : null;
    return serviceAppName(effectiveBrand?.orgName || effectiveBrand?.name, appName, slug || "", custom);
  };
  const value = react.useMemo(
    () => ({
      slug,
      tenant: effectiveBrand,
      isLoading,
      error,
      getServiceTitle
    }),
    [slug, effectiveBrand, isLoading, error]
  );
  return /* @__PURE__ */ jsxRuntime.jsx(TenantBrandingContext.Provider, { value, children });
}
function useTenantBranding() {
  const context = react.useContext(TenantBrandingContext);
  if (!context) {
    return {
      slug: "",
      tenant: null,
      isLoading: false,
      error: null,
      getServiceTitle: (s) => s
    };
  }
  return context;
}

// src/components/navigation/app-sidebar-model.ts
function isExternalHref(href) {
  return /^https?:\/\//i.test(href);
}
function stripQueryAndHash(path) {
  const cut = path.search(/[?#]/);
  const bare = cut === -1 ? path : path.slice(0, cut);
  return bare.length > 1 ? bare.replace(/\/+$/, "") : bare;
}
function isSidebarItemActive(item, pathname) {
  if (!pathname || isExternalHref(item.href)) return false;
  const href = stripQueryAndHash(item.href);
  const path = stripQueryAndHash(pathname);
  if (!href) return false;
  if (path === href) return true;
  if (item.exact || href === "/") return false;
  return path.startsWith(`${href}/`);
}
function isSidebarItemVisible(item, can) {
  if (item.hidden) return false;
  if (!item.permission || !can) return true;
  const codes = Array.isArray(item.permission) ? item.permission : [item.permission];
  if (codes.length === 0) return true;
  return codes.some((code) => can(code));
}
function visibleSidebarGroups(groups, can) {
  return groups.filter((g) => !g.hidden).map((g) => ({ ...g, items: g.items.filter((item) => isSidebarItemVisible(item, can)) })).filter((g) => g.items.length > 0);
}
function sidebarBadgeText(badge) {
  if (badge === null || badge === void 0 || badge === "") return null;
  if (typeof badge === "number") {
    if (!Number.isFinite(badge) || badge <= 0) return null;
    return badge > 99 ? "99+" : String(Math.floor(badge));
  }
  return badge;
}
function sidebarUserInitial(user) {
  const source = (user?.name || user?.email || "").trim();
  const first = source.match(/[\p{L}\p{N}]/u)?.[0];
  return first ? first.toUpperCase() : "?";
}
function brandInitials(name) {
  const words = (name || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
var HEIGHT = {
  sidebar: "h-12",
  topnav: "h-8",
  mark: "h-8"
};
var TILE = {
  sidebar: "h-12 w-12 rounded-xl text-base",
  topnav: "h-8 w-8 rounded-lg text-xs",
  mark: "h-8 w-8 rounded-lg text-xs"
};
var NAME = {
  sidebar: "text-base",
  topnav: "text-sm",
  mark: "text-sm"
};
var SQUARE_RATIO = 1.3;
function TenantLogo({
  name,
  logoUrl,
  darkLogoUrl,
  iconUrl,
  size = "sidebar",
  showName = "auto",
  badge,
  maxWidth = 180,
  priority = false,
  className = "",
  nameClassName = ""
}) {
  const [lightFailed, setLightFailed] = react.useState(false);
  const [darkFailed, setDarkFailed] = react.useState(false);
  const [iconFailed, setIconFailed] = react.useState(false);
  const [ratio, setRatio] = react.useState(null);
  react.useEffect(() => {
    setLightFailed(false);
    setRatio(null);
  }, [logoUrl]);
  react.useEffect(() => setDarkFailed(false), [darkLogoUrl]);
  react.useEffect(() => setIconFailed(false), [iconUrl]);
  const isMark = size === "mark";
  const light = !lightFailed && logoUrl ? logoUrl : null;
  const dark = !darkFailed && darkLogoUrl ? darkLogoUrl : null;
  const icon = !iconFailed && iconUrl ? iconUrl : null;
  const loading = priority ? "eager" : "lazy";
  let image;
  let hasImage = true;
  if (isMark && icon) {
    image = /* @__PURE__ */ jsxRuntime.jsx("img", { src: icon, alt: name, width: 32, height: 32, loading, decoding: "async", onError: () => setIconFailed(true), className: "h-8 w-8 shrink-0 rounded-lg object-contain" });
  } else if (light) {
    const imgClass = isMark ? "h-8 w-8 shrink-0 rounded-lg object-contain" : `${HEIGHT[size]} w-auto shrink-0 object-contain object-left`;
    const style = isMark ? void 0 : { maxWidth };
    const lightImg = /* @__PURE__ */ jsxRuntime.jsx(
      "img",
      {
        src: light,
        alt: name,
        loading,
        fetchPriority: priority ? "high" : void 0,
        decoding: "async",
        onError: () => setLightFailed(true),
        onLoad: (e) => {
          const el = e.currentTarget;
          if (el.naturalHeight > 0) setRatio(el.naturalWidth / el.naturalHeight);
        },
        style,
        className: dark ? `${imgClass} dark:hidden` : imgClass
      }
    );
    image = dark ? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      lightImg,
      /* @__PURE__ */ jsxRuntime.jsx("img", { src: dark, alt: name, loading, decoding: "async", onError: () => setDarkFailed(true), style, className: `${imgClass} hidden dark:block` })
    ] }) : lightImg;
  } else {
    hasImage = false;
    const initials = brandInitials(name);
    image = /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", className: `grid shrink-0 place-items-center bg-primary font-bold text-primary-foreground shadow-sm ${TILE[size]}`, children: initials || "\u2022" });
  }
  const nameVisible = !isMark && !!name && (showName === true || showName === "auto" && (!hasImage || ratio !== null && ratio <= SQUARE_RATIO));
  return /* @__PURE__ */ jsxRuntime.jsxs("span", { className: `inline-flex min-w-0 items-center gap-3 ${className}`, children: [
    image,
    nameVisible && /* @__PURE__ */ jsxRuntime.jsx("span", { className: `min-w-0 truncate font-bold tracking-tight text-foreground ${NAME[size]} ${nameClassName}`, children: name }),
    !hasImage && !nameVisible && name && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "sr-only", children: name }),
    badge && !isMark && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground", children: badge })
  ] });
}
function readDocumentDark() {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}
function writeDocumentDark(dark) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  try {
    window.localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
  }
}
function ThemeToggleButton({ isDark, onToggle, label = "Dark mode", showLabel = false, className = "" }) {
  const controlled = isDark !== void 0 && !!onToggle;
  const [ownDark, setOwnDark] = react.useState(false);
  react.useEffect(() => {
    if (controlled) return;
    setOwnDark(readDocumentDark());
  }, [controlled]);
  const dark = controlled ? !!isDark : ownDark;
  const toggle = () => {
    if (controlled) {
      onToggle();
      return;
    }
    const next = !readDocumentDark();
    writeDocumentDark(next);
    setOwnDark(next);
  };
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "button",
    {
      type: "button",
      onClick: toggle,
      "aria-pressed": dark,
      "aria-label": showLabel ? void 0 : label,
      title: label,
      className: `inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`,
      children: [
        dark ? /* @__PURE__ */ jsxRuntime.jsx(SunIcon, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntime.jsx(MoonIcon, { className: "h-4 w-4" }),
        showLabel && /* @__PURE__ */ jsxRuntime.jsx("span", { children: label })
      ]
    }
  );
}
function MoonIcon({ className }) {
  return /* @__PURE__ */ jsxRuntime.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" }) });
}
function SunIcon({ className }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
var DEFAULT_LABELS = {
  navigation: "Main navigation",
  signedInAs: "Signed in as",
  signOut: "Sign out",
  soon: "Soon",
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
  closeMenu: "Close menu",
  darkMode: "Dark mode"
};
var DefaultLink = ({ href, children, ...rest }) => /* @__PURE__ */ jsxRuntime.jsx("a", { href, ...rest, children });
var FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";
function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}
function AppSidebar({
  groups,
  brand,
  user,
  onSignOut,
  headerExtra,
  footerExtra,
  pathname,
  isActive,
  can,
  renderFeatureLock,
  LinkComponent = DefaultLink,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  mobileOpen = false,
  onMobileOpenChange,
  theme,
  loading = false,
  activeVariant = "solid",
  labels: labelOverrides,
  id,
  className = ""
}) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const autoId = react.useId();
  const sidebarId = id ?? `app-sidebar-${autoId.replace(/:/g, "")}`;
  const [ownCollapsed, setOwnCollapsed] = react.useState(defaultCollapsed);
  const isControlled = collapsedProp !== void 0;
  const rail = isControlled ? !!collapsedProp : ownCollapsed;
  const showCollapseButton = collapsible && (!isControlled || !!onCollapsedChange);
  const toggleRail = () => {
    const next = !rail;
    if (!isControlled) setOwnCollapsed(next);
    onCollapsedChange?.(next);
  };
  const closeDrawer = react.useCallback(() => onMobileOpenChange?.(false), [onMobileOpenChange]);
  const closeButtonRef = react.useRef(null);
  const openerRef = react.useRef(null);
  react.useEffect(() => {
    if (!mobileOpen) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(min-width: 1024px)").matches) return;
    openerRef.current = document.activeElement;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus?.();
      openerRef.current = null;
    };
  }, [mobileOpen]);
  const onKeyDown = (e) => {
    if (e.key === "Escape" && mobileOpen) {
      e.stopPropagation();
      closeDrawer();
    }
  };
  const visible = visibleSidebarGroups(groups, can);
  const activeOf = (item) => isActive ? isActive(item, pathname) : isSidebarItemActive(item, pathname);
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    mobileOpen && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden", onClick: closeDrawer, "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntime.jsxs(
      "aside",
      {
        id: sidebarId,
        "aria-label": brand.name || labels.navigation,
        onKeyDown,
        className: cx(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground",
          "transition-[transform,visibility,width] duration-300 ease-out motion-reduce:transition-none",
          "lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:max-w-none lg:translate-x-0 lg:visible",
          mobileOpen ? "translate-x-0 visible shadow-2xl lg:shadow-none" : "-translate-x-full invisible",
          rail ? "lg:w-[4.5rem]" : "lg:w-64",
          className
        ),
        children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx("flex h-[4.5rem] shrink-0 items-center gap-2 border-b border-border px-4", rail && "lg:justify-center lg:px-2"), children: [
            /* @__PURE__ */ jsxRuntime.jsx(BrandBlock, { brand, rail, LinkComponent, onNavigate: closeDrawer }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                ref: closeButtonRef,
                type: "button",
                onClick: closeDrawer,
                "aria-label": labels.closeMenu,
                className: cx("ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-accent-foreground lg:hidden", FOCUS_RING),
                children: /* @__PURE__ */ jsxRuntime.jsx(XIcon, { className: "h-5 w-5" })
              }
            )
          ] }),
          headerExtra && /* @__PURE__ */ jsxRuntime.jsx("div", { className: cx("shrink-0 border-b border-border px-3 py-3", rail && "lg:hidden"), children: headerExtra }),
          /* @__PURE__ */ jsxRuntime.jsx("nav", { "aria-label": labels.navigation, className: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]", children: loading ? /* @__PURE__ */ jsxRuntime.jsx("ul", { className: "grid gap-1", "aria-busy": "true", children: [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntime.jsx("li", { className: "h-11 animate-pulse rounded-xl bg-muted", "aria-hidden": "true" }, i)) }) : /* @__PURE__ */ jsxRuntime.jsx("div", { className: "grid gap-4", children: visible.map((group, index) => /* @__PURE__ */ jsxRuntime.jsx(
            GroupSection,
            {
              group,
              index,
              rail,
              idPrefix: sidebarId,
              activeOf,
              activeVariant,
              labels,
              LinkComponent,
              renderFeatureLock,
              onNavigate: closeDrawer
            },
            group.key ?? group.label ?? `group-${index}`
          )) }) }),
          showCollapseButton && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "hidden shrink-0 px-3 pb-2 lg:block", children: /* @__PURE__ */ jsxRuntime.jsxs(
            "button",
            {
              type: "button",
              onClick: toggleRail,
              "aria-expanded": !rail,
              "aria-controls": sidebarId,
              "aria-label": rail ? labels.expand : labels.collapse,
              title: rail ? labels.expand : labels.collapse,
              className: cx(
                "flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                rail && "justify-center px-0",
                FOCUS_RING
              ),
              children: [
                /* @__PURE__ */ jsxRuntime.jsx(ChevronsIcon, { className: cx("h-4 w-4 shrink-0 transition-transform", rail && "rotate-180") }),
                !rail && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate", children: labels.collapse })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxRuntime.jsx(
            AccountCard,
            {
              user,
              rail,
              onSignOut,
              theme,
              footerExtra,
              labels
            }
          )
        ]
      }
    )
  ] });
}
function BrandBlock({
  brand,
  rail,
  LinkComponent,
  onNavigate
}) {
  const content = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx("flex min-w-0 flex-1", rail && "lg:hidden"), children: /* @__PURE__ */ jsxRuntime.jsx(
      TenantLogo,
      {
        size: "sidebar",
        name: brand.name,
        logoUrl: brand.logoUrl,
        darkLogoUrl: brand.darkLogoUrl,
        showName: false,
        maxWidth: "100%",
        className: "w-full",
        priority: true
      }
    ) }),
    rail && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "hidden lg:inline-flex", children: /* @__PURE__ */ jsxRuntime.jsx(TenantLogo, { size: "mark", name: brand.name, logoUrl: brand.logoUrl, darkLogoUrl: brand.darkLogoUrl, iconUrl: brand.iconUrl }) }),
    brand.badge && /* @__PURE__ */ jsxRuntime.jsx(RoleBadge, { text: brand.badge, rail })
  ] });
  const wrapClass = cx("flex min-w-0 flex-1 items-center gap-3 rounded-xl", rail && "lg:justify-center");
  if (brand.href) {
    return /* @__PURE__ */ jsxRuntime.jsx(LinkComponent, { href: brand.href, onClick: onNavigate, title: brand.name, "aria-label": brand.name, className: cx(wrapClass, "min-h-11", FOCUS_RING), children: content });
  }
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: wrapClass, children: content });
}
function RoleBadge({ text, rail }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      className: cx(
        "shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground",
        rail && "lg:hidden"
      ),
      children: text
    }
  );
}
function useAutoExpand(active, defaultOpen) {
  const [open, setOpen] = react.useState(active || defaultOpen);
  const [prevActive, setPrevActive] = react.useState(active);
  if (active !== prevActive) {
    setPrevActive(active);
    if (active) setOpen(true);
  }
  return [open, () => setOpen((v) => !v)];
}
function GroupSection({ group, index, rail, idPrefix, activeOf, activeVariant, labels, LinkComponent, renderFeatureLock, onNavigate }) {
  const hasActive = group.items.some(activeOf);
  const foldable = !!group.label && group.collapsible !== false;
  const [open, toggle] = useAutoExpand(hasActive, group.defaultOpen ?? true);
  const shown = !foldable || open;
  const listId = `${idPrefix}-group-${index}`;
  const headingId = `${listId}-label`;
  const foldedBadge = !shown ? group.items.reduce((n, item) => n + (typeof item.badge === "number" && item.badge > 0 ? item.badge : 0), 0) : 0;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
    group.label && (foldable ? /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        type: "button",
        id: headingId,
        onClick: toggle,
        "aria-expanded": open,
        "aria-controls": listId,
        className: cx(
          "mb-1 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground",
          rail && "lg:hidden",
          FOCUS_RING
        ),
        children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "min-w-0 flex-1 truncate", children: group.label }),
          foldedBadge > 0 && /* @__PURE__ */ jsxRuntime.jsx(CountChip, { text: sidebarBadgeText(foldedBadge), onSolid: false }),
          /* @__PURE__ */ jsxRuntime.jsx(ChevronDownIcon, { className: cx("h-3.5 w-3.5 shrink-0 transition-transform duration-200", open && "rotate-180") })
        ]
      }
    ) : /* @__PURE__ */ jsxRuntime.jsx(
      "p",
      {
        id: headingId,
        className: cx("mb-1 flex min-h-8 items-center px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground", rail && "lg:hidden"),
        children: group.label
      }
    )),
    rail && index > 0 && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "mx-2 mb-2 hidden border-t border-border lg:block", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntime.jsx(
      "ul",
      {
        id: listId,
        "aria-labelledby": group.label ? headingId : void 0,
        className: cx("grid gap-1", !shown && (rail ? "hidden lg:grid" : "hidden")),
        children: group.items.map((item) => /* @__PURE__ */ jsxRuntime.jsx(
          SidebarItem,
          {
            item,
            active: activeOf(item),
            rail,
            activeVariant,
            labels,
            LinkComponent,
            renderFeatureLock,
            onNavigate
          },
          item.key ?? item.href
        ))
      }
    )
  ] });
}
function SidebarItem({
  item,
  active,
  rail,
  activeVariant,
  labels,
  LinkComponent,
  renderFeatureLock,
  onNavigate
}) {
  const Icon = item.icon;
  const solid = active && activeVariant === "solid";
  const badge = sidebarBadgeText(item.badge);
  const title = item.title ?? item.label;
  const base = cx(
    "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
    rail && "lg:justify-center lg:px-0",
    FOCUS_RING
  );
  const inner = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    Icon ? /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "h-[1.125rem] w-[1.125rem] shrink-0" }) : /* @__PURE__ */ jsxRuntime.jsx(DotIcon, { className: "h-[1.125rem] w-[1.125rem] shrink-0 opacity-60" }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx("min-w-0 flex-1 truncate", rail && "lg:sr-only"), children: item.label }),
    item.soon && /* @__PURE__ */ jsxRuntime.jsx(
      "span",
      {
        className: cx(
          "shrink-0 rounded-full border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground",
          rail && "lg:hidden"
        ),
        children: labels.soon
      }
    ),
    !item.soon && badge && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx("shrink-0", rail && "lg:hidden"), children: /* @__PURE__ */ jsxRuntime.jsx(CountChip, { text: badge, onSolid: solid }) }),
      rail && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "absolute right-2 top-2 hidden h-2 w-2 rounded-full bg-primary ring-2 ring-card lg:block", "aria-hidden": "true" })
    ] })
  ] });
  let node;
  if (item.soon) {
    node = /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-disabled": "true", title: `${title} (${labels.soon})`, className: cx(base, "cursor-not-allowed font-medium text-muted-foreground/60"), children: inner });
  } else {
    const className = cx(
      base,
      active ? solid ? "bg-primary font-semibold text-primary-foreground shadow-sm" : "bg-primary/10 font-semibold text-primary" : "font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    );
    const external = item.external || isExternalHref(item.href);
    node = external ? /* @__PURE__ */ jsxRuntime.jsx("a", { href: item.href, target: "_blank", rel: "noopener noreferrer", title, onClick: onNavigate, className, children: inner }) : /* @__PURE__ */ jsxRuntime.jsx(LinkComponent, { href: item.href, title, onClick: onNavigate, "aria-current": active ? "page" : void 0, className, children: inner });
  }
  return /* @__PURE__ */ jsxRuntime.jsx("li", { children: item.feature && renderFeatureLock ? renderFeatureLock(item.feature, node, item) : node });
}
function CountChip({ text, onSolid }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      className: cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
        onSolid ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/15 text-primary"
      ),
      children: text
    }
  );
}
function AccountCard({
  user,
  rail,
  onSignOut,
  theme,
  footerExtra,
  labels
}) {
  const [avatarFailed, setAvatarFailed] = react.useState(false);
  react.useEffect(() => setAvatarFailed(false), [user?.avatarUrl]);
  const primary = user?.name || user?.email || "";
  const hasUser = !!primary;
  const showTheme = theme !== false;
  if (!hasUser && !showTheme && !onSignOut && !footerExtra) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx("shrink-0 border-t border-border p-3", rail && "lg:px-2"), children: [
    footerExtra && /* @__PURE__ */ jsxRuntime.jsx("div", { className: cx("mb-3", rail && "lg:hidden"), children: footerExtra }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx("rounded-2xl border border-border bg-background/60 p-3 shadow-sm", rail && "lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"), children: [
      hasUser && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx("flex items-center gap-3 px-1 pb-3", rail && "lg:justify-center lg:px-0"), title: user?.email || primary, children: [
        user?.avatarUrl && !avatarFailed ? /* @__PURE__ */ jsxRuntime.jsx("img", { src: user.avatarUrl, alt: "", onError: () => setAvatarFailed(true), className: "h-9 w-9 shrink-0 rounded-full object-cover" }) : /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", className: "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary", children: sidebarUserInitial(user) }),
        /* @__PURE__ */ jsxRuntime.jsxs("span", { className: cx("min-w-0", rail && "lg:sr-only"), children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block text-xs text-muted-foreground", children: labels.signedInAs }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block truncate text-sm font-medium text-foreground", children: primary }),
          user?.subtitle && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block truncate text-xs text-muted-foreground", children: user.subtitle })
        ] })
      ] }),
      (showTheme || onSignOut) && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx("flex gap-2", rail && "lg:flex-col lg:items-center"), children: [
        showTheme && /* @__PURE__ */ jsxRuntime.jsx(
          ThemeToggleButton,
          {
            isDark: theme ? theme.isDark : void 0,
            onToggle: theme ? theme.onToggle : void 0,
            label: labels.darkMode,
            className: "bg-muted"
          }
        ),
        onSignOut && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            onClick: onSignOut,
            title: labels.signOut,
            className: cx(
              "flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-muted px-3 text-sm font-medium text-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
              rail && "lg:w-11 lg:flex-none lg:px-0",
              FOCUS_RING
            ),
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(LogOutIcon, { className: "h-4 w-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx(rail && "lg:sr-only"), children: labels.signOut })
            ]
          }
        )
      ] })
    ] })
  ] });
}
function Svg({ className, children }) {
  return /* @__PURE__ */ jsxRuntime.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": "true", children });
}
var XIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18M6 6l12 12" }) });
var ChevronDownIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 9 6 6 6-6" }) });
var ChevronsIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m11 17-5-5 5-5M18 17l-5-5 5-5" }) });
var LogOutIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" }) });
var DotIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "3" }) });
function TenantAppSidebar({ brand, appName, serviceKey, ...rest }) {
  const { tenant, slug, getServiceTitle } = useTenantBranding();
  const tenantName = tenant?.name || tenant?.orgName || slug || "";
  const name = brand?.name ?? (appName ? getServiceTitle(appName, serviceKey) : tenantName);
  const resolved = {
    ...brand,
    name,
    logoUrl: brand?.logoUrl !== void 0 ? brand.logoUrl : tenant?.logoUrl ?? null,
    darkLogoUrl: brand?.darkLogoUrl !== void 0 ? brand.darkLogoUrl : tenant?.logoDarkUrl ?? null
  };
  return /* @__PURE__ */ jsxRuntime.jsx(AppSidebar, { ...rest, brand: resolved });
}

exports.TenantAppSidebar = TenantAppSidebar;
exports.TenantBrandingProvider = TenantBrandingProvider;
exports.defaultTenantCacheAdapter = defaultTenantCacheAdapter;
exports.fetchOutletBrands = fetchOutletBrands;
exports.fetchTenantBySlug = fetchTenantBySlug;
exports.kvKey = kvKey;
exports.parseBrandFromTenant = parseBrandFromTenant;
exports.parseOutletBrands = parseOutletBrands;
exports.readableForegroundHsl = readableForegroundHsl;
exports.serviceAppName = serviceAppName;
exports.serviceBrandingEntry = serviceBrandingEntry;
exports.serviceBrandingFor = serviceBrandingFor;
exports.serviceBrandingMap = serviceBrandingMap;
exports.serviceFullName = serviceFullName;
exports.serviceShortName = serviceShortName;
exports.tenantBrandWord = tenantBrandWord;
exports.useOutletBrand = useOutletBrand;
exports.useTenantBranding = useTenantBranding;
exports.withOutletBrand = withOutletBrand;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
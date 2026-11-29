'use strict';

var react = require('react');
var jsxRuntime = require('react/jsx-runtime');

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
function resolveAppIdentity(tenant, opts) {
  const meta = tenant?.metadata;
  const text = (v) => typeof v === "string" ? v.trim() : "";
  const entry = serviceBrandingEntry(meta, opts.service) ?? {};
  const businessName = text(tenant?.name) || opts.slug;
  return {
    businessName,
    appName: serviceFullName(businessName, opts.label, opts.slug, entry),
    shortName: serviceShortName(businessName, opts.label, opts.slug, entry),
    description: text(entry.tagline) || text(meta?.tagline) || opts.defaultDescription(businessName),
    themeColor: text(entry.theme_color) || text(tenant?.brand_colors?.primary) || text(meta?.primary_color) || opts.defaultThemeColor,
    backgroundColor: text(tenant?.brand_colors?.secondary) || text(meta?.secondary_color) || opts.defaultBackgroundColor || "#ffffff",
    iconUrl: text(entry.icon_url) || text(tenant?.logo_url) || text(meta?.logo_url) || null,
    custom: !!text(entry.name)
  };
}

// src/components/navigation/app-sidebar-model.ts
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

exports.TenantLogo = TenantLogo;
exports.resolveAppIdentity = resolveAppIdentity;
exports.serviceAppName = serviceAppName;
exports.serviceBrandingEntry = serviceBrandingEntry;
exports.serviceBrandingMap = serviceBrandingMap;
exports.serviceFullName = serviceFullName;
exports.serviceShortName = serviceShortName;
exports.tenantBrandWord = tenantBrandWord;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
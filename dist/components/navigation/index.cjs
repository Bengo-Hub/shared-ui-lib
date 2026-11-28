'use strict';

var jsxRuntime = require('react/jsx-runtime');
var react = require('react');

// src/components/navigation/mobile-bottom-nav.tsx
var DefaultLink = ({ href, className, children, ...rest }) => /* @__PURE__ */ jsxRuntime.jsx("a", { href, className, ...rest, children });
function MobileBottomNav({
  tabs,
  centerAction,
  onOpenMore,
  moreLabel = "More",
  LinkComponent = DefaultLink,
  className = ""
}) {
  const Link = LinkComponent;
  const hasCenter = !!centerAction;
  const colCount = tabs.length + (hasCenter ? 1 : 0) + (onOpenMore ? 1 : 0);
  return /* @__PURE__ */ jsxRuntime.jsx(
    "nav",
    {
      className: `lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] ${className}`,
      children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid items-end h-16", style: { gridTemplateColumns: `repeat(${Math.max(colCount, 1)}, minmax(0, 1fr))` }, children: [
        tabs.slice(0, Math.ceil(tabs.length / 2)).map((tab) => /* @__PURE__ */ jsxRuntime.jsx(NavTab, { tab, Link }, tab.key)),
        hasCenter && centerAction && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex items-end justify-center", children: centerAction.href ? /* @__PURE__ */ jsxRuntime.jsx(
          Link,
          {
            href: centerAction.href,
            "aria-label": centerAction.label,
            className: "mb-2 flex h-14 w-14 -translate-y-3 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 active:scale-95 transition-transform",
            children: /* @__PURE__ */ jsxRuntime.jsx(centerAction.icon, { className: "h-7 w-7" })
          }
        ) : /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onClick: centerAction.onClick,
            "aria-label": centerAction.label,
            className: "mb-2 flex h-14 w-14 -translate-y-3 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 active:scale-95 transition-transform",
            children: /* @__PURE__ */ jsxRuntime.jsx(centerAction.icon, { className: "h-7 w-7" })
          }
        ) }),
        tabs.slice(Math.ceil(tabs.length / 2)).map((tab) => /* @__PURE__ */ jsxRuntime.jsx(NavTab, { tab, Link }, tab.key)),
        onOpenMore && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            onClick: onOpenMore,
            className: "flex h-full flex-col items-center justify-center gap-1 text-muted-foreground active:text-foreground",
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(MoreDotsIcon, { className: "h-5 w-5" }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-[10px] font-semibold leading-none", children: moreLabel })
            ]
          }
        )
      ] })
    }
  );
}
function NavTab({ tab, Link }) {
  const Icon = tab.icon;
  return /* @__PURE__ */ jsxRuntime.jsxs(
    Link,
    {
      href: tab.href,
      className: `flex h-full flex-col items-center justify-center gap-1 transition-colors ${tab.active ? "text-primary" : "text-muted-foreground active:text-foreground"}`,
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "h-5 w-5" }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "max-w-full truncate text-[10px] font-semibold leading-none", children: tab.label })
      ]
    }
  );
}
function MoreDotsIcon({ className }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className, children: [
    /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "4", y1: "12", x2: "20", y2: "12" }),
    /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "4", y1: "6", x2: "20", y2: "6" }),
    /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "4", y1: "18", x2: "20", y2: "18" })
  ] });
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
  sidebar: "h-10",
  topnav: "h-8",
  mark: "h-8"
};
var TILE = {
  sidebar: "h-10 w-10 rounded-xl text-sm",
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
var DefaultLink2 = ({ href, children, ...rest }) => /* @__PURE__ */ jsxRuntime.jsx("a", { href, ...rest, children });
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
  LinkComponent = DefaultLink2,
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
  const showName = brand.logoVariant === "wordmark" ? false : brand.logoVariant === "mark" ? true : "auto";
  const content = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx("flex min-w-0", rail && "lg:hidden"), children: /* @__PURE__ */ jsxRuntime.jsx(
      TenantLogo,
      {
        size: "sidebar",
        name: brand.name,
        logoUrl: brand.logoUrl,
        darkLogoUrl: brand.darkLogoUrl,
        showName,
        maxWidth: brand.badge ? 150 : 180,
        priority: true
      }
    ) }),
    rail && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "hidden lg:inline-flex", children: /* @__PURE__ */ jsxRuntime.jsx(TenantLogo, { size: "mark", name: brand.name, logoUrl: brand.logoUrl, darkLogoUrl: brand.darkLogoUrl, iconUrl: brand.iconUrl }) }),
    brand.badge && /* @__PURE__ */ jsxRuntime.jsx(RoleBadge, { text: brand.badge, rail })
  ] });
  const wrapClass = cx("flex min-w-0 items-center gap-3 rounded-xl", rail && "lg:justify-center");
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
function AppSidebarMenuButton({ open, onOpenChange, controls, label = "Open menu", className = "" }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      onClick: () => onOpenChange(!open),
      "aria-expanded": open,
      "aria-controls": controls,
      "aria-label": label,
      className: cx("inline-flex h-11 w-11 items-center justify-center rounded-xl text-foreground hover:bg-accent lg:hidden", FOCUS_RING, className),
      children: /* @__PURE__ */ jsxRuntime.jsx(MenuIcon, { className: "h-5 w-5" })
    }
  );
}
function Svg({ className, children }) {
  return /* @__PURE__ */ jsxRuntime.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": "true", children });
}
var XIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18M6 6l12 12" }) });
var MenuIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M4 6h16M4 12h16M4 18h16" }) });
var ChevronDownIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 9 6 6 6-6" }) });
var ChevronsIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m11 17-5-5 5-5M18 17l-5-5 5-5" }) });
var LogOutIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" }) });
var DotIcon = ({ className }) => /* @__PURE__ */ jsxRuntime.jsx(Svg, { className, children: /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "3" }) });

exports.AppSidebar = AppSidebar;
exports.AppSidebarMenuButton = AppSidebarMenuButton;
exports.MobileBottomNav = MobileBottomNav;
exports.TenantLogo = TenantLogo;
exports.ThemeToggleButton = ThemeToggleButton;
exports.isSidebarItemActive = isSidebarItemActive;
exports.isSidebarItemVisible = isSidebarItemVisible;
exports.sidebarBadgeText = sidebarBadgeText;
exports.visibleSidebarGroups = visibleSidebarGroups;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
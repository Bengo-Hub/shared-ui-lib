'use strict';

var react = require('react');
var reactDom = require('react-dom');
var lucideReact = require('lucide-react');
var jsxRuntime = require('react/jsx-runtime');

// src/components/account-panel/account-panel.tsx

// src/components/account-panel/org-switcher-model.ts
var ORG_SWITCHER_PATH = "/api/v1/auth/me/memberships";
var ANY_SERVICE = "*";
function switchableOrganisations(list, service) {
  const tag = service.trim().toLowerCase();
  const seen = /* @__PURE__ */ new Set();
  return list.filter((o) => {
    if (!o.slug || seen.has(o.slug)) return false;
    seen.add(o.slug);
    if (!tag || tag === ANY_SERVICE || o.all_services || o.services == null) return true;
    return o.services.some((s) => s.toLowerCase() === tag);
  });
}
function shouldShowOrgSwitcher(list) {
  return list.length >= 2;
}
async function fetchSwitchableOrganisations(source, fetchImpl = fetch) {
  const url = `${source.authApiBase.replace(/\/+$/, "")}${ORG_SWITCHER_PATH}?service=${encodeURIComponent(source.service)}`;
  let init;
  if (source.withCredentials) {
    init = { headers: { Accept: "application/json" }, credentials: "include" };
  } else {
    const token = await source.getAccessToken?.();
    if (!token) return [];
    init = { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } };
  }
  const res = await fetchImpl(url, init);
  if (!res.ok) throw new Error(`memberships ${res.status}`);
  const body = await res.json();
  return switchableOrganisations(body.tenants ?? [], source.service);
}
var CACHE_TTL_MS = 6e4;
var cache = /* @__PURE__ */ new Map();
function cached(key) {
  const hit = cache.get(key);
  return hit && Date.now() - hit.at < CACHE_TTL_MS ? hit.list : void 0;
}
function useSwitchableOrganisations(props) {
  const { authApiBase, getAccessToken, withCredentials, service, userKey } = props;
  const key = `${authApiBase}|${userKey ?? ""}|${service}`;
  const [list, setList] = react.useState(() => cached(key) ?? []);
  const [loading, setLoading] = react.useState(() => !cached(key));
  react.useEffect(() => {
    const hit = cached(key);
    if (hit) {
      setList(hit);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchSwitchableOrganisations({ authApiBase, getAccessToken, withCredentials, service }).then((orgs) => {
      cache.set(key, { at: Date.now(), list: orgs });
      if (!cancelled) setList(orgs);
    }).catch(() => {
      if (!cancelled) setList([]);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);
  return { organisations: list, loading };
}
function OrgSwitcher(props) {
  const { currentSlug, onSwitch, className } = props;
  const { organisations } = useSwitchableOrganisations(props);
  const [switching, setSwitching] = react.useState(null);
  if (!shouldShowOrgSwitcher(organisations)) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className, children: [
    /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mb-2 px-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground", children: "Organisation" }),
    /* @__PURE__ */ jsxRuntime.jsx("ul", { className: "flex flex-col gap-0.5", children: organisations.map((org) => {
      const current = org.slug === currentSlug;
      return /* @__PURE__ */ jsxRuntime.jsx("li", { children: /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          disabled: current || switching !== null,
          "aria-current": current ? "true" : void 0,
          onClick: () => {
            setSwitching(org.slug);
            onSwitch(org.slug);
          },
          className: `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground ${current ? "bg-secondary" : "hover:bg-secondary disabled:opacity-60"}`,
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Building2, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "min-w-0 flex-1 truncate", children: org.name || org.slug }),
            current && /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Check, { className: "h-4 w-4 shrink-0 text-primary", "aria-label": "Signed in" }),
            switching === org.slug && /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-4 w-4 shrink-0 animate-spin text-muted-foreground", "aria-label": "Switching" })
          ]
        }
      ) }, org.slug);
    }) })
  ] });
}
function initials(name, email) {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)).toUpperCase();
}
function AccountPanel({ open, onClose, user, onSignOut, links, children, orgSwitcher }) {
  const [mounted, setMounted] = react.useState(open);
  react.useEffect(() => {
    if (open) setMounted(true);
  }, [open]);
  react.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!mounted || typeof document === "undefined") return null;
  return reactDom.createPortal(
    /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        className: `fixed inset-0 z-50 flex justify-end bg-black/30 transition-opacity duration-200 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`,
        onClick: onClose,
        onTransitionEnd: (e) => {
          if (e.target === e.currentTarget && !open) setMounted(false);
        },
        children: /* @__PURE__ */ jsxRuntime.jsxs(
          "div",
          {
            className: `flex h-full w-full max-w-sm flex-col overflow-y-auto bg-card shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`,
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex items-center justify-end p-3", children: /* @__PURE__ */ jsxRuntime.jsx(
                "button",
                {
                  onClick: onClose,
                  "aria-label": "Close",
                  className: "rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground",
                  children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-4 w-4" })
                }
              ) }),
              /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center gap-2 px-6 pb-6 text-center", children: [
                user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- host-app-supplied avatar, arbitrary origin
                  /* @__PURE__ */ jsxRuntime.jsx("img", { src: user.avatarUrl, alt: user.name, className: "h-16 w-16 rounded-full object-cover" })
                ) : /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary", children: initials(user.name, user.email) }),
                /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-base font-semibold text-foreground", children: user.name }),
                /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-muted-foreground", children: user.email })
              ] }),
              orgSwitcher && /* @__PURE__ */ jsxRuntime.jsx(OrgSwitcher, { ...orgSwitcher, className: "border-t border-border px-4 py-4" }),
              children && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "border-t border-border px-4 py-4", children }),
              links && links.length > 0 && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "border-t border-border px-4 py-4", children: [
                /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mb-2 px-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground", children: "Resources" }),
                /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex flex-col gap-0.5", children: links.map((link) => /* @__PURE__ */ jsxRuntime.jsx(
                  "a",
                  {
                    href: link.href,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    className: "rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary",
                    children: link.label
                  },
                  link.href
                )) })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx("div", { className: "mt-auto border-t border-border p-4", children: /* @__PURE__ */ jsxRuntime.jsxs(
                "button",
                {
                  onClick: onSignOut,
                  className: "flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary/70",
                  children: [
                    /* @__PURE__ */ jsxRuntime.jsx(lucideReact.LogOut, { className: "h-4 w-4" }),
                    " Sign out"
                  ]
                }
              ) })
            ]
          }
        )
      }
    ),
    document.body
  );
}

exports.ANY_SERVICE = ANY_SERVICE;
exports.AccountPanel = AccountPanel;
exports.ORG_SWITCHER_PATH = ORG_SWITCHER_PATH;
exports.OrgSwitcher = OrgSwitcher;
exports.fetchSwitchableOrganisations = fetchSwitchableOrganisations;
exports.shouldShowOrgSwitcher = shouldShowOrgSwitcher;
exports.switchableOrganisations = switchableOrganisations;
exports.useSwitchableOrganisations = useSwitchableOrganisations;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
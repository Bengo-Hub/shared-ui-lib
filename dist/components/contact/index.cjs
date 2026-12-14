'use strict';

var react = require('react');
var PhoneInput = require('react-phone-number-input');
var jsxRuntime = require('react/jsx-runtime');
var lucideReact = require('lucide-react');
var flags = require('react-phone-number-input/flags');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var PhoneInput__default = /*#__PURE__*/_interopDefault(PhoneInput);
var flags__default = /*#__PURE__*/_interopDefault(flags);

// src/components/contact/phone-input.tsx
function isValidPhone(value) {
  if (!value) return false;
  try {
    return PhoneInput.isValidPhoneNumber(value);
  } catch {
    return false;
  }
}
function repairPhoneNumber(value, defaultCountry) {
  if (!value || !value.startsWith("+")) return value;
  if (defaultCountry && value.startsWith("+0")) {
    try {
      const local = PhoneInput.parsePhoneNumber(value.slice(1), defaultCountry);
      if (local?.isValid()) return local.number;
    } catch {
    }
  }
  try {
    const parsed = PhoneInput.parsePhoneNumber(value);
    if (parsed?.isValid()) return parsed.number;
    if (defaultCountry) {
      try {
        const local = PhoneInput.parsePhoneNumber(value.slice(1), defaultCountry);
        if (local?.isValid()) return local.number;
      } catch {
      }
    }
    if (!parsed) return value;
    const code = parsed.countryCallingCode;
    const national = parsed.nationalNumber;
    const candidates = [];
    if (national.startsWith(code)) candidates.push(`+${national}`);
    if (national.startsWith("0")) candidates.push(`+${code}${national.replace(/^0+/, "")}`);
    for (const c of candidates) {
      if (isValidPhone(c)) return c;
    }
  } catch {
  }
  return value;
}
var loadedFlags;
var flagsLoading;
function loadFlags() {
  flagsLoading ?? (flagsLoading = import('react-phone-number-input/flags').then((m) => loadedFlags = m.default).catch((err) => {
    flagsLoading = void 0;
    throw err;
  }));
  return flagsLoading;
}
function LocalFlag({ country, countryName: countryName2 }) {
  const [flags2, setFlags] = react.useState(loadedFlags);
  react.useEffect(() => {
    if (flags2) return;
    let live = true;
    loadFlags().then(
      (f) => {
        if (live) setFlags(f);
      },
      () => {
      }
    );
    return () => {
      live = false;
    };
  }, [flags2]);
  const Flag = flags2?.[country];
  return Flag ? /* @__PURE__ */ jsxRuntime.jsx(Flag, { title: countryName2 }) : /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true" });
}
function PhoneInputField({
  value,
  onChange,
  placeholder = "e.g. 743 793 901",
  disabled,
  className,
  defaultCountry = "KE",
  id
}) {
  const [displayValue, setDisplayValue] = react.useState(() => {
    if (value && !value.startsWith("+")) {
      try {
        const parsed = PhoneInput.parsePhoneNumber(value, defaultCountry);
        if (parsed?.isValid()) return parsed.number;
      } catch {
      }
    }
    return value;
  });
  react.useEffect(() => {
    if (displayValue && displayValue !== value) {
      onChange(displayValue);
    }
  }, []);
  return /* @__PURE__ */ jsxRuntime.jsx(
    PhoneInput__default.default,
    {
      id,
      international: true,
      defaultCountry,
      flagComponent: LocalFlag,
      value: displayValue,
      onChange: (v) => {
        const fixed = v ? repairPhoneNumber(v, defaultCountry) : v;
        setDisplayValue(fixed);
        onChange(fixed ?? "");
      },
      placeholder,
      disabled,
      className
    }
  );
}

// src/components/combobox/fixed-position.ts
var GAP = 4;
var MARGIN = 8;
var INDIVIDUAL_TRANSFORMS = ["translate", "scale", "rotate"];
function makesContainingBlock(el) {
  const s = getComputedStyle(el);
  if (s.transform !== "none" || s.perspective !== "none" || s.filter !== "none") return true;
  const props = s;
  if (INDIVIDUAL_TRANSFORMS.some((p) => {
    const v = props[p];
    return !!v && v !== "none";
  })) return true;
  const backdrop = s.backdropFilter;
  if (backdrop && backdrop !== "none") return true;
  if (/transform|translate|scale|rotate|perspective|filter/.test(s.willChange)) return true;
  if (/paint|layout|strict|content/.test(s.contain)) return true;
  const containerType = s.containerType;
  return !!containerType && containerType !== "normal";
}
function fixedContainingBlock(el) {
  let node = el.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    if (makesContainingBlock(node)) return node;
    node = node.parentElement;
  }
  return null;
}
function toFixedFrame(anchor, top, left) {
  const cb = fixedContainingBlock(anchor);
  if (!cb) return { top, left };
  const c = cb.getBoundingClientRect();
  return { top: top - c.top - cb.clientTop + cb.scrollTop, left: left - c.left - cb.clientLeft + cb.scrollLeft };
}
function fixedPanelPosition(anchor, preferredHeight, minWidth = 0) {
  const r = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(Math.max(r.width, minWidth), vw - MARGIN * 2);
  const left = Math.min(Math.max(r.left, MARGIN), vw - width - MARGIN);
  const below = vh - r.bottom - GAP - MARGIN;
  const above = r.top - GAP - MARGIN;
  const openAbove = below < Math.min(preferredHeight, 240) && above > below;
  const maxHeight = Math.max(160, openAbove ? above : below);
  const height = Math.min(preferredHeight, maxHeight);
  const top = openAbove ? r.top - GAP - height : r.bottom + GAP;
  return { ...toFixedFrame(anchor, top, left), width, maxHeight };
}

// src/components/search/debounce.ts
var DEFAULT_SEARCH_DELAY_MS = 300;
function createDebouncer(fn, delay = DEFAULT_SEARCH_DELAY_MS, options = {}) {
  let timer = null;
  let maxTimer = null;
  let lastArgs = null;
  const clearTimers = () => {
    if (timer) clearTimeout(timer);
    if (maxTimer) clearTimeout(maxTimer);
    timer = null;
    maxTimer = null;
  };
  const invoke = () => {
    const args = lastArgs;
    clearTimers();
    lastArgs = null;
    if (args) fn(...args);
  };
  const debounced = ((...args) => {
    lastArgs = args;
    if (timer) clearTimeout(timer);
    timer = setTimeout(invoke, delay);
    if (options.maxWait !== void 0 && !maxTimer) {
      maxTimer = setTimeout(invoke, options.maxWait);
    }
  });
  debounced.cancel = () => {
    clearTimers();
    lastArgs = null;
  };
  debounced.flush = () => {
    if (lastArgs) invoke();
  };
  debounced.pending = () => lastArgs !== null;
  return debounced;
}
function isAbortError(error) {
  if (!error || typeof error !== "object") return false;
  const name = error.name;
  const code = error.code;
  return name === "AbortError" || name === "CanceledError" || code === "ERR_CANCELED";
}
function createSearchRunner(getSearch) {
  let seq = 0;
  let controller = null;
  const cancel = () => {
    seq += 1;
    controller?.abort();
    controller = null;
  };
  const run = async (term) => {
    cancel();
    const mine = seq;
    const own = new AbortController();
    controller = own;
    try {
      const value = await getSearch()(term, { signal: own.signal });
      return mine === seq ? { status: "ok", value } : { status: "stale" };
    } catch (error) {
      if (mine !== seq || isAbortError(error)) return { status: "stale" };
      return { status: "error", error };
    } finally {
      if (controller === own) controller = null;
    }
  };
  return { run, cancel };
}
function useLatestRef(value) {
  const ref = react.useRef(value);
  ref.current = value;
  return ref;
}
function useDebouncedCallback(fn, delay = DEFAULT_SEARCH_DELAY_MS, options = {}) {
  const fnRef = useLatestRef(fn);
  const { maxWait } = options;
  const debounced = react.useMemo(
    () => createDebouncer((...args) => fnRef.current(...args), delay, { maxWait }),
    [delay, maxWait, fnRef]
  );
  react.useEffect(() => () => debounced.cancel(), [debounced]);
  return debounced;
}
function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}
function SearchableCombobox({
  options,
  value,
  onChange,
  valueLabel,
  onRemoteSearch,
  remoteThreshold = 5,
  debounceMs = DEFAULT_SEARCH_DELAY_MS,
  errorText = "Search failed. Check the connection and try again.",
  onLoadMore,
  hasMore,
  loading,
  placeholder = "Select\u2026",
  searchPlaceholder = "Search\u2026",
  emptyText = "No matches",
  disabled,
  clearable = true,
  className,
  footer,
  onCreate,
  createLabel = 'Add "{text}"'
}) {
  const [open, setOpen] = react.useState(false);
  const [creating, setCreating] = react.useState(false);
  const [query, setQuery] = react.useState("");
  const [remoteResults, setRemoteResults] = react.useState([]);
  const [remoteLoading, setRemoteLoading] = react.useState(false);
  const [remoteFailed, setRemoteFailed] = react.useState(false);
  const ref = react.useRef(null);
  const panelRef = react.useRef(null);
  const onRemoteSearchRef = useLatestRef(onRemoteSearch);
  const runner = react.useMemo(
    () => createSearchRunner(
      () => (q, context) => onRemoteSearchRef.current?.(q, context) ?? Promise.resolve([])
    ),
    [onRemoteSearchRef]
  );
  react.useEffect(() => () => runner.cancel(), [runner]);
  const [panelPos, setPanelPos] = react.useState(null);
  react.useLayoutEffect(() => {
    if (!open) return;
    const anchor = ref.current;
    if (!anchor) return;
    setPanelPos(fixedPanelPosition(anchor, 300, 220));
  }, [open]);
  react.useEffect(() => {
    if (!open) return;
    const openedAt = Date.now();
    const KEYBOARD_SETTLE_MS = 400;
    function onScroll(e) {
      if (Date.now() - openedAt < KEYBOARD_SETTLE_MS) return;
      if (panelRef.current?.contains(e.target)) return;
      const anchor = ref.current;
      if (!anchor) return;
      const target = e.target;
      const isRelevant = target === document || target === window || target instanceof Node && target.contains(anchor);
      if (!isRelevant) return;
      setOpen(false);
    }
    function onResize() {
      if (Date.now() - openedAt < KEYBOARD_SETTLE_MS) return;
      setOpen(false);
    }
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);
  const [selectedCache, setSelectedCache] = react.useState(void 0);
  const selected = options.find((o) => o.value === value) ?? (selectedCache && selectedCache.value === value ? selectedCache : void 0) ?? (value && valueLabel ? { value, label: valueLabel } : void 0);
  const localMatches = react.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.hint ?? "").toLowerCase().includes(q) || (o.description ?? "").toLowerCase().includes(q)
    );
  }, [options, query]);
  const runRemote = useDebouncedCallback((q) => {
    void runner.run(q).then((outcome) => {
      if (outcome.status === "stale") return;
      setRemoteResults(outcome.status === "ok" ? outcome.value : []);
      setRemoteFailed(outcome.status === "error");
      setRemoteLoading(false);
    });
  }, debounceMs);
  const hasRemote = !!onRemoteSearch;
  react.useEffect(() => {
    if (!hasRemote) return;
    const q = query.trim();
    if (!q || localMatches.length >= remoteThreshold) {
      runRemote.cancel();
      runner.cancel();
      setRemoteResults([]);
      setRemoteFailed(false);
      setRemoteLoading(false);
      return;
    }
    setRemoteLoading(true);
    runRemote(q);
  }, [query, localMatches.length, hasRemote, remoteThreshold, runRemote, runner]);
  const merged = react.useMemo(() => {
    if (remoteResults.length === 0) return localMatches;
    const seen = new Set(localMatches.map((o) => o.value));
    return [...localMatches, ...remoteResults.filter((o) => !seen.has(o.value))];
  }, [localMatches, remoteResults]);
  const [active, setActive] = react.useState(-1);
  const listId = `scb${react.useId()}`;
  react.useEffect(() => {
    if (!open) return;
    const at = merged.findIndex((o) => o.value === value);
    setActive(merged.length ? Math.max(at, 0) : -1);
  }, [open, merged, value]);
  react.useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);
  const close = react.useCallback(() => {
    setOpen(false);
    setQuery("");
    setRemoteResults([]);
  }, []);
  react.useEffect(() => {
    if (!open) return;
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) close();
    }
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  const select = (o) => {
    setSelectedCache(o);
    onChange(o.value, o);
    close();
  };
  const busy = loading || remoteLoading || creating;
  const typed = query.trim();
  const canCreate = !!onCreate && typed.length > 0 && !merged.some((o) => o.label.trim().toLowerCase() === typed.toLowerCase() || o.value.toLowerCase() === typed.toLowerCase());
  const create = async () => {
    if (!onCreate || !canCreate) return;
    setCreating(true);
    try {
      const made = await onCreate(typed);
      if (made) select(made);
      else close();
    } finally {
      setCreating(false);
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { ref, className: cx("relative", className), children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        type: "button",
        disabled,
        onClick: () => open ? close() : setOpen(true),
        onKeyDown: (e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
          }
        },
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        className: "flex w-full items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60",
        children: [
          /* @__PURE__ */ jsxRuntime.jsxs("span", { className: cx("flex min-w-0 items-center gap-2 text-left", !selected && "text-muted-foreground"), children: [
            selected?.icon,
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate", children: selected ? selected.label : placeholder })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "flex items-center gap-1", children: [
            clearable && selected && !disabled && /* @__PURE__ */ jsxRuntime.jsx(
              lucideReact.X,
              {
                className: "h-4 w-4 text-muted-foreground hover:text-foreground",
                onClick: (e) => {
                  e.stopPropagation();
                  setSelectedCache(void 0);
                  onChange("", void 0);
                }
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronsUpDown, { className: "h-4 w-4 shrink-0 text-muted-foreground" })
          ] })
        ]
      }
    ),
    open && panelPos && /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        ref: panelRef,
        style: { position: "fixed", top: panelPos.top, left: panelPos.left, width: panelPos.width, maxHeight: panelPos.maxHeight, zIndex: 60 },
        className: "flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl",
        children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-2 border-b border-border px-3 py-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Search, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                autoFocus: true,
                value: query,
                onChange: (e) => setQuery(e.target.value),
                role: "combobox",
                "aria-expanded": true,
                "aria-controls": listId,
                "aria-autocomplete": "list",
                "aria-activedescendant": active >= 0 ? `${listId}-${active}` : void 0,
                onKeyDown: (e) => {
                  const n = merged.length;
                  if (n > 0 && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End")) {
                    e.preventDefault();
                    setActive(
                      (i) => e.key === "Home" ? 0 : e.key === "End" ? n - 1 : e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n
                    );
                    return;
                  }
                  if (e.key === "Enter") {
                    if (active >= 0 && active < n) {
                      e.preventDefault();
                      select(merged[active]);
                    } else if (canCreate && n === 0) {
                      e.preventDefault();
                      void create();
                    }
                  }
                },
                placeholder: searchPlaceholder,
                className: "w-full bg-transparent text-sm text-foreground focus:outline-none"
              }
            ),
            busy && /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-4 w-4 shrink-0 animate-spin text-muted-foreground" })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("ul", { id: listId, role: "listbox", className: "max-h-60 min-h-0 flex-1 overflow-y-auto py-1", children: [
            canCreate && /* @__PURE__ */ jsxRuntime.jsx("li", { children: /* @__PURE__ */ jsxRuntime.jsxs(
              "button",
              {
                type: "button",
                onClick: () => void create(),
                disabled: creating,
                className: "flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-primary hover:bg-muted/60 disabled:opacity-60",
                children: [
                  /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Plus, { className: "h-4 w-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate", children: createLabel.replace("{text}", typed) })
                ]
              }
            ) }),
            merged.length === 0 && canCreate ? null : merged.length === 0 ? /* @__PURE__ */ jsxRuntime.jsx("li", { className: "px-3 py-6 text-center text-sm text-muted-foreground", children: busy ? "Searching\u2026" : remoteFailed ? errorText : emptyText }) : merged.map((o, i) => /* @__PURE__ */ jsxRuntime.jsx("li", { id: `${listId}-${i}`, role: "option", "aria-selected": o.value === value, children: /* @__PURE__ */ jsxRuntime.jsxs(
              "button",
              {
                type: "button",
                tabIndex: -1,
                onClick: () => select(o),
                onMouseMove: () => i !== active && setActive(i),
                className: cx(
                  "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-muted/60",
                  i === active && "bg-muted/60"
                ),
                children: [
                  /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                    o.icon,
                    /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "min-w-0", children: [
                      /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "flex items-baseline gap-2", children: [
                        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate text-foreground", children: o.label }),
                        o.hint && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "shrink-0 text-xs text-muted-foreground", children: o.hint })
                      ] }),
                      o.description && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block truncate text-xs text-muted-foreground", children: o.description })
                    ] })
                  ] }),
                  o.value === value && /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Check, { className: "h-4 w-4 shrink-0 text-primary" })
                ]
              }
            ) }, o.value)),
            hasMore && onLoadMore && /* @__PURE__ */ jsxRuntime.jsx("li", { children: /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                onClick: onLoadMore,
                className: "w-full px-3 py-2 text-center text-xs font-medium text-primary hover:bg-muted/60",
                children: "Load more\u2026"
              }
            ) })
          ] }),
          footer && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "border-t border-border p-1", children: footer })
        ]
      }
    )
  ] });
}
var regionNames;
function countryName(iso) {
  if (regionNames === void 0) {
    try {
      regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    } catch {
      regionNames = null;
    }
  }
  return regionNames?.of(iso) ?? iso;
}
function listCountries() {
  return PhoneInput.getCountries().map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));
}
function FlagIcon({ code, className }) {
  const Flag = flags__default.default[code];
  return /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      className: className ?? "inline-flex h-3.5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-[2px] ring-1 ring-black/10",
      children: Flag ? /* @__PURE__ */ jsxRuntime.jsx(Flag, { title: code }) : /* @__PURE__ */ jsxRuntime.jsx("span", { className: "h-full w-full bg-muted" })
    }
  );
}
function CountrySelect({
  value,
  onChange,
  placeholder = "Select a country\u2026",
  searchPlaceholder = "Search countries\u2026",
  disabled,
  className
}) {
  const options = react.useMemo(
    () => listCountries().map((c) => ({ value: c.code, label: c.name, icon: /* @__PURE__ */ jsxRuntime.jsx(FlagIcon, { code: c.code }) })),
    []
  );
  const isKnown = value ? options.some((o) => o.value === value) : false;
  return /* @__PURE__ */ jsxRuntime.jsx(
    SearchableCombobox,
    {
      options,
      value,
      onChange,
      valueLabel: value && !isKnown ? value : void 0,
      placeholder,
      searchPlaceholder,
      emptyText: "No countries match",
      disabled,
      clearable: false,
      className
    }
  );
}

// src/components/contact/birthday.ts
var DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function isLeap(y) {
  return y % 4 === 0 && y % 100 !== 0 || y % 400 === 0;
}
function validateBirthday(b, today = /* @__PURE__ */ new Date()) {
  if (!Number.isInteger(b.month) || b.month < 1 || b.month > 12) return "Choose a month";
  const max = DAYS_IN_MONTH[b.month - 1];
  if (!Number.isInteger(b.day) || b.day < 1 || b.day > max) return "Choose a valid day for that month";
  if (b.year !== void 0 && b.year !== 0) {
    if (!Number.isInteger(b.year) || b.year < 1900) return "Enter a year from 1900";
    if (b.month === 2 && b.day === 29 && !isLeap(b.year)) return `${b.year} has no 29 February`;
    if (new Date(b.year, b.month - 1, b.day) > today) return "A birthday cannot be in the future";
  }
  return null;
}
function parseBirthday(raw) {
  const s = (raw ?? "").trim();
  if (!s) return null;
  let m = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(s);
  if (m) {
    const b = { day: +m[1], month: +m[2], ...m[3] ? { year: +m[3] } : {} };
    return validateBirthday(b) ? null : b;
  }
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(s);
  if (m) {
    const b = { year: +m[1], month: +m[2], day: +m[3] };
    return validateBirthday(b) ? null : b;
  }
  m = /^(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) {
    const b = { month: +m[1], day: +m[2] };
    return validateBirthday(b) ? null : b;
  }
  return null;
}
function formatBirthday(b) {
  if (!b) return "";
  const dd = String(b.day).padStart(2, "0");
  const mm = String(b.month).padStart(2, "0");
  return b.year ? `${dd}/${mm}/${b.year}` : `${dd}/${mm}`;
}
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var fieldClass = "h-10 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50";
function BirthdayInput({
  value,
  onChange,
  label = "Birthday (optional)",
  hint = "So we can send you a birthday greeting. The year is optional.",
  withYear = true,
  disabled,
  className
}) {
  const id = react.useId();
  const day = value?.day ?? 0;
  const month = value?.month ?? 0;
  const year = value?.year;
  const emit = (next) => {
    if (!next.day || !next.month) {
      onChange(next.day || next.month ? { day: next.day, month: next.month, year: next.year } : null);
      return;
    }
    onChange({ day: next.day, month: next.month, ...next.year ? { year: next.year } : {} });
  };
  const error = day && month ? validateBirthday({ day, month, year }) : null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className, children: [
    /* @__PURE__ */ jsxRuntime.jsx("label", { htmlFor: `${id}-day`, className: "mb-1 block text-sm font-medium", children: label }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        "select",
        {
          id: `${id}-day`,
          "aria-label": "Day",
          className: fieldClass,
          value: day || "",
          disabled,
          onChange: (e) => emit({ day: Number(e.target.value) || 0, month, year }),
          children: [
            /* @__PURE__ */ jsxRuntime.jsx("option", { value: "", children: "Day" }),
            Array.from({ length: 31 }, (_, i) => i + 1).map((d) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: d, children: d }, d))
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsxs(
        "select",
        {
          "aria-label": "Month",
          className: `${fieldClass} flex-1`,
          value: month || "",
          disabled,
          onChange: (e) => emit({ day, month: Number(e.target.value) || 0, year }),
          children: [
            /* @__PURE__ */ jsxRuntime.jsx("option", { value: "", children: "Month" }),
            MONTHS.map((m, i) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: i + 1, children: m }, m))
          ]
        }
      ),
      withYear && /* @__PURE__ */ jsxRuntime.jsx(
        "input",
        {
          "aria-label": "Year (optional)",
          className: `${fieldClass} w-24`,
          inputMode: "numeric",
          placeholder: "Year",
          maxLength: 4,
          value: year ? String(year) : "",
          disabled,
          onChange: (e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
            emit({ day, month, year: digits.length === 4 ? Number(digits) : void 0 });
          }
        }
      )
    ] }),
    error ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-1 text-xs text-destructive", role: "alert", children: error }) : hint ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: hint }) : null
  ] });
}

exports.BirthdayInput = BirthdayInput;
exports.CountrySelect = CountrySelect;
exports.FlagIcon = FlagIcon;
exports.PhoneInputField = PhoneInputField;
exports.countryName = countryName;
exports.formatBirthday = formatBirthday;
exports.isValidPhone = isValidPhone;
exports.listCountries = listCountries;
exports.parseBirthday = parseBirthday;
exports.repairPhoneNumber = repairPhoneNumber;
exports.validateBirthday = validateBirthday;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
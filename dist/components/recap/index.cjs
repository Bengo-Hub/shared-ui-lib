'use strict';

var jsxRuntime = require('react/jsx-runtime');
var react = require('react');
var lucideReact = require('lucide-react');

// src/components/recap/recap-model.ts
var EN = {
  title: "Year in Review",
  loading: "Loading...",
  yearSoFar: "Year so far",
  final: "Full year",
  to: "to",
  share: "Share",
  download: "Download",
  close: "Close",
  next: "Next",
  previous: "Previous",
  pause: "Pause",
  play: "Play",
  refresh: "Refresh",
  refreshing: "Refreshing...",
  retry: "Try again",
  loadFailed: "The year in review could not be loaded.",
  empty: "There is not enough activity for a year in review yet.",
  open: "Open",
  ready: (label, year) => `Your ${year} ${label} is ready`,
  missing: (sources) => `Not included: ${sources}.`,
  updated: (when) => `Updated ${when}`,
  playYear: "Play your year",
  heroTitle: (year) => `Your ${year} in review`,
  spotlightBody: "Your year in numbers, card by card. Play it, then share the cards you like.",
  notNow: "Not now",
  seeAll: "See every highlight",
  highlights: "Highlights",
  badgeNew: "New",
  change: (pct) => `${Math.abs(pct)}% ${pct >= 0 ? "up" : "down"} on last year`,
  emptyTitle: (year) => `Your ${year} in review will show here`
};
var SW = {
  title: "Muhtasari wa Mwaka",
  loading: "Inapakia...",
  yearSoFar: "Mwaka hadi sasa",
  final: "Mwaka mzima",
  to: "hadi",
  share: "Shiriki",
  download: "Pakua",
  close: "Funga",
  next: "Mbele",
  previous: "Nyuma",
  pause: "Simamisha",
  play: "Endelea",
  refresh: "Onyesha upya",
  refreshing: "Inaonyesha upya...",
  retry: "Jaribu tena",
  loadFailed: "Muhtasari wa mwaka haukuweza kupakiwa.",
  empty: "Bado hakuna shughuli za kutosha kwa muhtasari wa mwaka.",
  open: "Fungua",
  ready: (label, year) => `${label} yako ya ${year} iko tayari`,
  missing: (sources) => `Haijajumuishwa: ${sources}.`,
  updated: (when) => `Imesasishwa ${when}`,
  playYear: "Cheza mwaka wako",
  heroTitle: (year) => `Mwaka wako wa ${year}`,
  spotlightBody: "Mwaka wako kwa namba, kadi moja baada ya nyingine. Icheze, kisha shiriki kadi unazopenda.",
  notNow: "Baadaye",
  seeAll: "Ona mambo yote muhimu",
  highlights: "Mambo muhimu",
  badgeNew: "Mpya",
  change: (pct) => `${pct >= 0 ? "Juu" : "Chini"} kwa ${Math.abs(pct)}% ukilinganisha na mwaka jana`,
  emptyTitle: (year) => `Mwaka wako wa ${year} utaonekana hapa`
};
function recapLabels(locale, overrides) {
  return { ...locale === "sw" ? SW : EN, ...overrides ?? {} };
}
function periodText(r, labels) {
  const fmt = (iso) => {
    try {
      return new Intl.DateTimeFormat(r.locale === "sw" ? "sw-KE" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: r.timezone || void 0
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };
  const end = new Date(new Date(r.covered_to).getTime() - 1e3).toISOString();
  return `${fmt(r.period_from)} ${labels.to} ${fmt(end)}`;
}
function statusText(r, labels) {
  return `${periodText(r, labels)} \xB7 ${r.final ? labels.final : labels.yearSoFar}`;
}
function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function textOn(bg) {
  const l = luminance(bg);
  const onWhite = 1.05 / (l + 0.05);
  const onBlack = (l + 0.05) / 0.05;
  return onBlack >= onWhite ? "#111111" : "#ffffff";
}
function cardColours(theme, index) {
  const valid = (c) => c && hexToRgb(c) ? c : void 0;
  const primary = valid(theme.primary) ?? "#1f2937";
  const cycle = [primary, valid(theme.secondary) ?? "#141414", valid(theme.accent) ?? primary];
  const bg = cycle[(index % cycle.length + cycle.length) % cycle.length];
  return { bg, fg: textOn(bg) };
}
function visibleCards(r) {
  return (r?.cards ?? []).filter((c) => c && (c.title || c.display));
}
function clampIndex(i, count) {
  if (count <= 0) return 0;
  return Math.min(Math.max(i, 0), count - 1);
}
function wrapText(text, maxWidth, measure, maxLines = 4) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (measure(next) <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:]?$/, "")}...`;
    return kept;
  }
  return lines;
}
function cardFileName(brandName, year, key) {
  const slug = `${brandName}-${year}-${key}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `${slug || "year-in-review"}.png`;
}
function launcherDismissKey(appKey, year) {
  return `recap-launcher-dismissed:${appKey}:${year}`;
}
function spotlightSeenKey(appKey, year) {
  return `recap-spotlight-seen:${appKey}:${year}`;
}
function recapSeenKey(appKey, year) {
  return `recap-seen:${appKey}:${year}`;
}
function recapSeasonYear(now = /* @__PURE__ */ new Date(), untilMonth = 1, untilDay = 31) {
  const m = now.getMonth() + 1;
  if (m === 12) return now.getFullYear();
  if (m < untilMonth || m === untilMonth && now.getDate() <= untilDay) return now.getFullYear() - 1;
  return null;
}
function teaserCards(r, n = 3) {
  const cards = visibleCards(r).filter((c) => c.kind !== "top_list" && c.display);
  const first = cards.filter((c) => c.kind === "stat" || c.kind === "growth");
  const rest = cards.filter((c) => c.kind !== "stat" && c.kind !== "growth");
  return [...first, ...rest].slice(0, n);
}
var RECAP_FLAG_EVENT = "recap-flag";
var pageFlags = /* @__PURE__ */ new Set();
function readFlag(key) {
  if (pageFlags.has(key)) return true;
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
function writeFlag(key) {
  pageFlags.add(key);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, "1");
  } catch {
  }
  window.dispatchEvent(new CustomEvent(RECAP_FLAG_EVENT, { detail: key }));
}
function subscribeRecapFlags(listener) {
  if (typeof window === "undefined") return () => {
  };
  window.addEventListener(RECAP_FLAG_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(RECAP_FLAG_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

// src/components/recap/recap-brand.ts
function recapBrandFromTenant(tenant, fallbackPrimary = "#1f2937") {
  return {
    name: tenant?.orgName || tenant?.name || "",
    logoUrl: tenant?.logoUrl ?? null,
    theme: {
      primary: tenant?.primaryColor || fallbackPrimary,
      secondary: tenant?.secondaryColor || void 0
    }
  };
}

// src/components/recap/recap-result.ts
function isRecapComputing(r) {
  return !!r && r.status === "computing";
}
function asRecap(r) {
  return r && !isRecapComputing(r) && Array.isArray(r.cards) ? r : null;
}
function normaliseRecapResult(data) {
  if (!data || typeof data !== "object") return null;
  if (data.status === "computing") return { status: "computing" };
  return Array.isArray(data.cards) ? data : null;
}
var RECAP_MAX_POLLS = 8;
function recapPollDelay(polls) {
  const n = polls < 0 ? 0 : polls;
  if (n >= RECAP_MAX_POLLS) return false;
  return Math.min(5e3 * 2 ** n, 4e4);
}

// src/components/recap/recap-canvas.ts
var RECAP_IMAGE_WIDTH = 1080;
var RECAP_IMAGE_HEIGHT = 1920;
var LOGO_TIMEOUT_MS = 2500;
function loadLogo(url) {
  if (!url || typeof Image === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), LOGO_TIMEOUT_MS);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}
function font(weight, size) {
  return `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
}
function drawLines(ctx, lines, x, y, lineHeight) {
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return y + lines.length * lineHeight;
}
function paintRecapCard(ctx, recap, card, index, brand, labels, logo) {
  const W = RECAP_IMAGE_WIDTH;
  const H = RECAP_IMAGE_HEIGHT;
  const pad = 96;
  const max = W - pad * 2;
  const { bg, fg } = cardColours(brand.theme, index);
  const measure = (s) => ctx.measureText(s).width;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = fg;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  let y = pad;
  if (logo && logo.naturalWidth > 0) {
    const h = 120;
    const w = Math.min(logo.naturalWidth / logo.naturalHeight * h, max / 2);
    ctx.drawImage(logo, pad, y, w, h);
    y += h + 32;
  }
  ctx.font = font(600, 44);
  y = drawLines(ctx, wrapText(brand.name, max, measure, 2), pad, y, 56);
  ctx.font = font(400, 34);
  ctx.globalAlpha = 0.8;
  y = drawLines(ctx, [`${recap.label} ${recap.year}`], pad, y + 8, 44);
  ctx.globalAlpha = 1;
  y = Math.max(y + 120, 560);
  ctx.font = font(600, 56);
  y = drawLines(ctx, wrapText(card.title, max, measure, 2), pad, y, 70);
  if (card.kind === "top_list" && card.items?.length) {
    y += 48;
    card.items.forEach((it, i) => {
      ctx.font = font(700, 64);
      ctx.fillText(String(i + 1), pad, y);
      ctx.font = font(600, 56);
      const label = wrapText(it.label, max - 260, measure, 1)[0] ?? "";
      ctx.fillText(label, pad + 90, y + 4);
      ctx.font = font(400, 40);
      ctx.textAlign = "right";
      ctx.fillText(new Intl.NumberFormat("en-KE").format(it.value), W - pad, y + 14);
      ctx.textAlign = "left";
      y += 120;
    });
  } else {
    y += 40;
    ctx.font = font(800, card.display.length > 12 ? 120 : 168);
    y = drawLines(ctx, wrapText(card.display, max, measure, 2), pad, y, card.display.length > 12 ? 140 : 190);
    if (card.label && card.kind !== "stat") {
      ctx.font = font(600, 60);
      y = drawLines(ctx, wrapText(card.label, max, measure, 2), pad, y + 16, 74);
    }
  }
  if (card.caption) {
    ctx.font = font(400, 46);
    drawLines(ctx, wrapText(card.caption, max, measure, 4), pad, Math.max(y + 64, 1320), 62);
  }
  ctx.font = font(400, 30);
  ctx.globalAlpha = 0.75;
  ctx.fillText(statusText(recap, labels), pad, H - pad - 40);
  ctx.globalAlpha = 1;
}
async function renderRecapCardPng(recap, card, index, brand, labels) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = RECAP_IMAGE_WIDTH;
  canvas.height = RECAP_IMAGE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const logo = await loadLogo(brand.logoUrl);
  const draw = (withLogo) => {
    paintRecapCard(ctx, recap, card, index, brand, labels, withLogo);
    return new Promise((resolve) => {
      try {
        canvas.toBlob((b) => resolve(b), "image/png");
      } catch {
        resolve(null);
      }
    });
  };
  const blob = await draw(logo);
  return blob ?? (logo ? draw(null) : null);
}

// src/components/recap/recap-share.ts
async function shareRecapImage(blob, fileName, opts = {}) {
  const nav = typeof navigator !== "undefined" ? navigator : void 0;
  const file = typeof File !== "undefined" ? new File([blob], fileName, { type: "image/png" }) : null;
  if (file && nav?.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: opts.title, text: opts.text, url: opts.url });
      return "shared";
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return "cancelled";
    }
  }
  return downloadBlob(blob, fileName) ? "downloaded" : "failed";
}
function downloadBlob(blob, fileName) {
  if (typeof document === "undefined" || typeof URL === "undefined") return false;
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1e4);
  }
}
var numberFmt = new Intl.NumberFormat("en-KE");
function RecapCardFace({ recap, card, brand }) {
  const longValue = card.display.length > 12;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex h-full flex-col px-6 pb-4 pt-6", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-3", children: [
      brand.logoUrl ? /* @__PURE__ */ jsxRuntime.jsx("img", { src: brand.logoUrl, alt: "", className: "h-9 w-auto max-w-[40%] object-contain" }) : null,
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxRuntime.jsx("p", { className: "truncate text-sm font-semibold", children: brand.name }),
        /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "text-xs opacity-80", children: [
          recap.label,
          " ",
          recap.year
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "mt-auto flex flex-col gap-3 pb-6", children: [
      /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "text-2xl font-semibold leading-tight", children: card.title }),
      card.kind === "top_list" && card.items?.length ? /* @__PURE__ */ jsxRuntime.jsx("ol", { className: "flex flex-col gap-2", children: card.items.map((it, i) => /* @__PURE__ */ jsxRuntime.jsxs("li", { className: "flex items-baseline gap-3", children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "w-6 text-2xl font-bold tabular-nums", children: i + 1 }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "min-w-0 flex-1 truncate text-lg font-semibold", children: it.label }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm tabular-nums opacity-80", children: numberFmt.format(it.value) })
      ] }, `${it.label}-${i}`)) }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx("p", { className: `${longValue ? "text-4xl" : "text-6xl"} font-extrabold leading-none tabular-nums break-words`, children: card.display }),
        card.label && card.kind !== "stat" ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-xl font-semibold", children: card.label }) : null
      ] }),
      card.caption ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-base leading-snug opacity-90", children: card.caption }) : null
    ] })
  ] });
}
function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
function RecapStory({
  recap,
  brand,
  inline = false,
  onClose,
  autoAdvanceMs = 6e3,
  startIndex = 0,
  labels: labelOverrides,
  shareUrl,
  onShareResult
}) {
  const labels = react.useMemo(() => recapLabels(recap.locale, labelOverrides), [recap.locale, labelOverrides]);
  const cards = react.useMemo(() => visibleCards(recap), [recap]);
  const [index, setIndex] = react.useState(() => clampIndex(startIndex, cards.length));
  const [paused, setPaused] = react.useState(() => prefersReducedMotion() || autoAdvanceMs <= 0);
  const [sharing, setSharing] = react.useState(false);
  const rootRef = react.useRef(null);
  const touchX = react.useRef(null);
  const go = react.useCallback((delta) => setIndex((i) => clampIndex(i + delta, cards.length)), [cards.length]);
  react.useEffect(() => {
    setIndex((i) => clampIndex(i, cards.length));
  }, [cards.length]);
  react.useEffect(() => {
    if (paused || autoAdvanceMs <= 0 || index >= cards.length - 1) return;
    const t = setTimeout(() => go(1), autoAdvanceMs);
    return () => clearTimeout(t);
  }, [paused, autoAdvanceMs, index, cards.length, go]);
  react.useEffect(() => {
    rootRef.current?.focus();
  }, []);
  const onKey = (e) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Escape" && !inline) onClose?.();
    else if (e.key === " ") {
      e.preventDefault();
      setPaused((p) => !p);
    } else return;
    e.stopPropagation();
  };
  const share = async () => {
    const card2 = cards[index];
    if (!card2 || sharing) return;
    setSharing(true);
    setPaused(true);
    try {
      const blob = await renderRecapCardPng(recap, card2, index, brand, labels);
      const result = blob ? await shareRecapImage(blob, cardFileName(brand.name, recap.year, card2.key), {
        title: `${brand.name} ${recap.label} ${recap.year}`,
        text: card2.caption,
        url: shareUrl
      }) : "failed";
      onShareResult?.(result, card2.key);
    } finally {
      setSharing(false);
    }
  };
  if (cards.length === 0) {
    return /* @__PURE__ */ jsxRuntime.jsx("p", { className: "p-6 text-sm text-muted-foreground", children: labels.empty });
  }
  const card = cards[index];
  const { bg, fg } = cardColours(brand.theme, index);
  const body = /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      ref: rootRef,
      tabIndex: -1,
      onKeyDown: onKey,
      onTouchStart: (e) => touchX.current = e.touches[0]?.clientX ?? null,
      onTouchEnd: (e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start != null && end != null && Math.abs(end - start) > 50) go(end < start ? 1 : -1);
      },
      className: "relative flex aspect-[9/16] w-full max-w-[min(92vw,calc(88vh*9/16))] flex-col overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white",
      style: { backgroundColor: bg, color: fg },
      "aria-roledescription": "story",
      "aria-label": `${brand.name} ${recap.label} ${recap.year}`,
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex gap-1 px-4 pt-4", "aria-hidden": "true", children: cards.map((c, i) => /* @__PURE__ */ jsxRuntime.jsx("span", { className: "h-1 flex-1 rounded-full", style: { backgroundColor: fg, opacity: i <= index ? 0.9 : 0.3 } }, `${c.source}-${c.key}-${i}`)) }),
        /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", "aria-label": labels.previous, className: "absolute inset-y-0 left-0 z-10 w-1/3 cursor-default", onClick: () => go(-1) }),
        /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", "aria-label": labels.next, className: "absolute inset-y-0 right-0 z-10 w-2/3 cursor-default", onClick: () => go(1) }),
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: "relative flex-1", "aria-live": "polite", children: /* @__PURE__ */ jsxRuntime.jsx(RecapCardFace, { recap, card, brand }) }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative z-20 flex items-center justify-between gap-2 px-4 pb-4 text-xs", children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "opacity-80", children: statusText(recap, labels) }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: () => go(-1), "aria-label": labels.previous, className: "rounded-full p-2 hover:bg-black/10 focus-visible:outline focus-visible:outline-2", children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronLeft, { className: "h-4 w-4" }) }),
            /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: () => setPaused((p) => !p), "aria-label": paused ? labels.play : labels.pause, className: "rounded-full p-2 hover:bg-black/10 focus-visible:outline focus-visible:outline-2", children: paused ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Play, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Pause, { className: "h-4 w-4" }) }),
            /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: () => go(1), "aria-label": labels.next, className: "rounded-full p-2 hover:bg-black/10 focus-visible:outline focus-visible:outline-2", children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronRight, { className: "h-4 w-4" }) }),
            /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", onClick: share, disabled: sharing, className: "ml-1 inline-flex items-center gap-1 rounded-full px-3 py-2 font-medium focus-visible:outline focus-visible:outline-2 disabled:opacity-60", style: { backgroundColor: fg, color: bg }, children: [
              sharing ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Share2, { className: "h-4 w-4" }),
              labels.share
            ] })
          ] })
        ] })
      ]
    }
  );
  if (inline) return /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex w-full justify-center", children: body });
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { role: "dialog", "aria-modal": "true", "aria-label": `${recap.label} ${recap.year}`, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3", children: [
    /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: onClose, "aria-label": labels.close, className: "absolute right-3 top-3 z-30 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white", children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-5 w-5" }) }),
    body
  ] });
}
function RecapYearMark({ year, fg, className }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      "aria-hidden": "true",
      className: `pointer-events-none absolute -right-4 select-none font-black leading-none tracking-tighter tabular-nums ${className ?? ""}`,
      style: { color: fg, opacity: 0.14 },
      children: year
    }
  );
}
function RecapTeasers({ cards, fg, size = "md" }) {
  if (cards.length === 0) return null;
  const value = size === "sm" ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl";
  return /* @__PURE__ */ jsxRuntime.jsx("dl", { className: "grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3", children: cards.map((c) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0", children: [
    /* @__PURE__ */ jsxRuntime.jsx("dt", { className: "sr-only", children: c.title }),
    /* @__PURE__ */ jsxRuntime.jsx("dd", { className: `${value} truncate font-bold leading-tight tabular-nums`, style: { color: fg }, children: c.display }),
    /* @__PURE__ */ jsxRuntime.jsx("dd", { className: "truncate text-sm", style: { color: fg, opacity: 0.8 }, children: c.kind === "peak" && c.label ? `${c.title}: ${c.label}` : c.title })
  ] }, c.key)) });
}
var numberFmt2 = new Intl.NumberFormat("en-KE");
function RecapTile({ card, labels }) {
  if (card.kind === "top_list" && card.items?.length) {
    return /* @__PURE__ */ jsxRuntime.jsxs("article", { className: "rounded-xl border bg-card p-5 text-card-foreground sm:row-span-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-sm font-medium text-muted-foreground", children: card.title }),
      /* @__PURE__ */ jsxRuntime.jsx("ol", { className: "mt-4 flex flex-col gap-3", children: card.items.map((it, i) => /* @__PURE__ */ jsxRuntime.jsxs("li", { className: "flex items-baseline gap-3", children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "w-5 shrink-0 text-lg font-bold tabular-nums text-muted-foreground", children: i + 1 }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "min-w-0 flex-1 truncate text-base font-semibold", children: it.label }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "shrink-0 text-sm tabular-nums text-muted-foreground", children: numberFmt2.format(it.value) })
      ] }, `${it.label}-${i}`)) }),
      card.caption ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-4 text-sm text-muted-foreground", children: card.caption }) : null
    ] });
  }
  const leadsWithLabel = (card.kind === "peak" || card.kind === "milestone") && !!card.label;
  const pct = card.kind === "growth" ? card.change_pct : void 0;
  return /* @__PURE__ */ jsxRuntime.jsxs("article", { className: "flex flex-col rounded-xl border bg-card p-5 text-card-foreground", children: [
    /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-sm font-medium text-muted-foreground", children: card.title }),
    /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-2 break-words text-3xl font-bold leading-tight tabular-nums", children: leadsWithLabel ? card.label : card.display }),
    leadsWithLabel && card.display && card.value > 0 ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-1 text-sm font-medium tabular-nums text-muted-foreground", children: card.display }) : null,
    typeof pct === "number" ? /* @__PURE__ */ jsxRuntime.jsxs(
      "p",
      {
        className: `mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${pct >= 0 ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-rose-500/10 text-rose-700 dark:text-rose-400"}`,
        children: [
          pct >= 0 ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.TrendingUp, { className: "h-3.5 w-3.5", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.TrendingDown, { className: "h-3.5 w-3.5", "aria-hidden": "true" }),
          labels.change(pct)
        ]
      }
    ) : null,
    card.caption ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-3 text-sm leading-snug text-muted-foreground", children: card.caption }) : null
  ] });
}
function RecapPanel({
  recap,
  brand,
  loading,
  error,
  onRetry,
  onRefresh,
  refreshing,
  years,
  year,
  onYearChange,
  sourceNames,
  labels: labelOverrides,
  storyProps,
  appKey,
  className
}) {
  const labels = react.useMemo(() => recapLabels(recap?.locale, labelOverrides), [recap?.locale, labelOverrides]);
  const [open, setOpen] = react.useState(false);
  const cards = visibleCards(recap);
  const teasers = teaserCards(recap, 3);
  const rest = cards.filter((c) => !teasers.includes(c));
  const shownYear = recap?.year ?? year ?? (/* @__PURE__ */ new Date()).getFullYear();
  const { bg, fg } = cardColours(brand.theme, 0);
  const missing = (recap?.missing ?? []).filter((m) => m.reason !== "no_activity" || cards.length > 0).map((m) => sourceNames?.[m.source] ?? m.source).join(", ");
  const ready = !loading && !error && !!recap && cards.length > 0;
  react.useEffect(() => {
    if (appKey && ready) writeFlag(recapSeenKey(appKey, shownYear));
  }, [appKey, ready, shownYear]);
  const onBrand = { color: fg, borderColor: `${fg}55` };
  return /* @__PURE__ */ jsxRuntime.jsxs("section", { className: `flex flex-col gap-6 ${className ?? ""}`, children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative overflow-hidden rounded-2xl px-6 py-7 sm:px-9 sm:py-9", style: { background: bg, color: fg }, children: [
      /* @__PURE__ */ jsxRuntime.jsx(RecapYearMark, { year: shownYear, fg, className: "-bottom-8 text-[8rem] sm:-bottom-12 sm:text-[13rem]" }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative flex flex-col gap-7", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-start justify-between gap-4", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0 max-w-2xl", children: [
            brand.name ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm font-medium opacity-80", children: brand.name }) : null,
            /* @__PURE__ */ jsxRuntime.jsx("h1", { className: "mt-1 text-3xl font-bold tracking-tight sm:text-4xl", children: labels.heroTitle(shownYear) }),
            recap ? /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "mt-2 text-base opacity-85", children: [
              recap.final ? labels.final : labels.yearSoFar,
              ": ",
              periodText(recap, labels)
            ] }) : null
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            years && years.length > 1 && onYearChange ? /* @__PURE__ */ jsxRuntime.jsx(
              "select",
              {
                value: year ?? shownYear,
                onChange: (e) => onYearChange(Number(e.target.value)),
                className: "h-9 rounded-md border bg-transparent px-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                style: { ...onBrand, outlineColor: fg },
                "aria-label": "Year",
                children: years.map((y) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: y, style: { color: "#111", background: "#fff" }, children: y }, y))
              }
            ) : null,
            onRefresh ? /* @__PURE__ */ jsxRuntime.jsxs(
              "button",
              {
                type: "button",
                onClick: onRefresh,
                disabled: refreshing || loading,
                className: "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50",
                style: { ...onBrand, outlineColor: fg },
                children: [
                  refreshing ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.RefreshCw, { className: "h-4 w-4", "aria-hidden": "true" }),
                  refreshing ? labels.refreshing : labels.refresh
                ]
              }
            ) : null
          ] })
        ] }),
        loading ? /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "flex items-center gap-2 text-base opacity-85", children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-5 w-5 animate-spin", "aria-hidden": "true" }),
          labels.loading
        ] }) : error ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-3", role: "alert", children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.AlertCircle, { className: "h-5 w-5", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-base", children: labels.loadFailed }),
          onRetry ? /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              onClick: onRetry,
              className: "h-9 rounded-md border px-3 text-sm font-medium hover:opacity-80",
              style: onBrand,
              children: labels.retry
            }
          ) : null
        ] }) : !ready ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "max-w-xl", children: [
          /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-lg font-semibold", children: labels.emptyTitle(shownYear) }),
          /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-1 text-base opacity-85", children: labels.empty })
        ] }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(RecapTeasers, { cards: teasers, fg }),
          /* @__PURE__ */ jsxRuntime.jsx("div", { children: /* @__PURE__ */ jsxRuntime.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setOpen(true),
              className: "inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100",
              style: { background: fg, color: bg, outlineColor: fg },
              children: [
                /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Play, { className: "h-5 w-5", "aria-hidden": "true", fill: "currentColor" }),
                labels.playYear
              ]
            }
          ) })
        ] })
      ] })
    ] }),
    ready && rest.length > 0 ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col gap-3", children: [
      /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "text-lg font-semibold", children: labels.highlights }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", children: rest.map((c) => /* @__PURE__ */ jsxRuntime.jsx(RecapTile, { card: c, labels }, c.key)) })
    ] }) : null,
    recap && ready ? /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "text-xs text-muted-foreground", children: [
      labels.updated(new Date(recap.computed_at).toLocaleString()),
      missing ? ` ${labels.missing(missing)}` : ""
    ] }) : null,
    open && recap ? /* @__PURE__ */ jsxRuntime.jsx(RecapStory, { recap, brand, onClose: () => setOpen(false), labels: labelOverrides, ...storyProps }) : null
  ] });
}
function RecapLauncher({
  recap,
  brand,
  appKey,
  href,
  spotlight = true,
  spotlightDelayMs = 900,
  labels: labelOverrides,
  storyProps,
  className
}) {
  const labels = react.useMemo(() => recapLabels(recap?.locale, labelOverrides), [recap?.locale, labelOverrides]);
  const [collapsed, setCollapsed] = react.useState(null);
  const [spot, setSpot] = react.useState(false);
  const [open, setOpen] = react.useState(false);
  const year = recap?.year ?? 0;
  const has = !!recap && visibleCards(recap).length > 0;
  react.useEffect(() => {
    if (!year || !has) return;
    setCollapsed(readFlag(launcherDismissKey(appKey, year)));
    if (!spotlight || readFlag(spotlightSeenKey(appKey, year)) || readFlag(recapSeenKey(appKey, year))) return;
    const t = window.setTimeout(() => setSpot(true), spotlightDelayMs);
    return () => window.clearTimeout(t);
  }, [appKey, year, has, spotlight, spotlightDelayMs]);
  if (!recap || !has) return null;
  const { bg, fg } = cardColours(brand.theme, 0);
  const teasers = teaserCards(recap, 3);
  const play = () => {
    writeFlag(recapSeenKey(appKey, year));
    writeFlag(spotlightSeenKey(appKey, year));
    setSpot(false);
    setOpen(true);
  };
  const closeSpotlight = () => {
    writeFlag(spotlightSeenKey(appKey, year));
    setSpot(false);
  };
  const collapse = () => {
    writeFlag(launcherDismissKey(appKey, year));
    setCollapsed(true);
  };
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    collapsed === null ? null : collapsed ? /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        type: "button",
        onClick: play,
        className: `inline-flex h-9 w-fit items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${className ?? ""}`,
        style: { background: bg, color: fg, outlineColor: bg },
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Sparkles, { className: "h-4 w-4", "aria-hidden": "true" }),
          labels.heroTitle(year)
        ]
      }
    ) : /* @__PURE__ */ jsxRuntime.jsxs(
      "section",
      {
        "aria-label": labels.heroTitle(year),
        className: `relative overflow-hidden rounded-2xl px-5 py-5 sm:px-7 sm:py-6 ${className ?? ""}`,
        style: { background: bg, color: fg },
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(RecapYearMark, { year, fg, className: "-bottom-5 text-[6rem] sm:-bottom-8 sm:text-[9rem]" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              onClick: collapse,
              "aria-label": labels.close,
              className: "absolute right-3 top-3 rounded-md p-1.5 hover:opacity-70 focus-visible:outline focus-visible:outline-2",
              style: { color: fg, outlineColor: fg },
              children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-4 w-4" })
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10", children: [
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0 lg:w-80 lg:shrink-0", children: [
              /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-xl font-bold leading-tight sm:text-2xl", children: labels.ready(recap.label, year) }),
              /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-3", children: [
                /* @__PURE__ */ jsxRuntime.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: play,
                    className: "inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                    style: { background: fg, color: bg, outlineColor: fg },
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Play, { className: "h-4 w-4", "aria-hidden": "true", fill: "currentColor" }),
                      labels.playYear
                    ]
                  }
                ),
                href ? /* @__PURE__ */ jsxRuntime.jsx("a", { href, className: "text-sm font-medium underline underline-offset-4 hover:opacity-80", style: { color: fg }, children: labels.seeAll }) : null
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: "min-w-0 flex-1 pr-6", children: /* @__PURE__ */ jsxRuntime.jsx(RecapTeasers, { cards: teasers, fg, size: "sm" }) })
          ] })
        ]
      }
    ),
    spot ? /* @__PURE__ */ jsxRuntime.jsx(RecapSpotlight, { recap, brand, labels, onPlay: play, onClose: closeSpotlight }) : null,
    open ? /* @__PURE__ */ jsxRuntime.jsx(RecapStory, { recap, brand, onClose: () => setOpen(false), labels: labelOverrides, ...storyProps }) : null
  ] });
}
function RecapSpotlight({ recap, brand, labels, onPlay, onClose }) {
  const playRef = react.useRef(null);
  const closeRef = react.useRef(onClose);
  closeRef.current = onClose;
  const { bg, fg } = cardColours(brand.theme, 0);
  react.useEffect(() => {
    playRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: "fixed inset-0 z-50 flex items-stretch justify-center bg-black/60 sm:items-center sm:p-6", onClick: onClose, children: /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "recap-spotlight-title",
      onClick: (e) => e.stopPropagation(),
      className: "relative flex w-full flex-col justify-end overflow-hidden px-7 pb-8 pt-16 sm:max-w-lg sm:rounded-3xl sm:pt-10 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95",
      style: { background: bg, color: fg },
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(RecapYearMark, { year: recap.year, fg, className: "-top-6 text-[10rem] sm:-top-10 sm:text-[11rem]" }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onClick: onClose,
            "aria-label": labels.close,
            className: "absolute right-4 top-4 rounded-md p-1.5 hover:opacity-70 focus-visible:outline focus-visible:outline-2",
            style: { color: fg, outlineColor: fg },
            children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-5 w-5" })
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative mt-auto flex flex-col gap-6 sm:mt-24", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
            brand.name ? /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm font-medium opacity-80", children: brand.name }) : null,
            /* @__PURE__ */ jsxRuntime.jsx("h2", { id: "recap-spotlight-title", className: "mt-1 text-3xl font-bold leading-tight tracking-tight", children: labels.ready(recap.label, recap.year) }),
            /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-2 text-base opacity-85", children: labels.spotlightBody })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(RecapTeasers, { cards: teaserCards(recap, 3), fg, size: "sm" }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntime.jsxs(
              "button",
              {
                ref: playRef,
                type: "button",
                onClick: onPlay,
                className: "inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                style: { background: fg, color: bg, outlineColor: fg },
                children: [
                  /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Play, { className: "h-5 w-5", "aria-hidden": "true", fill: "currentColor" }),
                  labels.playYear
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: onClose, className: "h-12 px-3 text-base font-medium hover:opacity-80", style: { color: fg }, children: labels.notNow })
          ] })
        ] })
      ]
    }
  ) });
}
function useRecapSeason(now) {
  const [year, setYear] = react.useState(null);
  react.useEffect(() => {
    setYear(recapSeasonYear(now ?? /* @__PURE__ */ new Date()));
  }, []);
  return year;
}
function useRecapNavBadge(appKey, locale, now) {
  const [badge, setBadge] = react.useState(void 0);
  react.useEffect(() => {
    const year = recapSeasonYear(now ?? /* @__PURE__ */ new Date());
    const read = () => setBadge(year !== null && !readFlag(recapSeenKey(appKey, year)) ? recapLabels(locale).badgeNew : void 0);
    read();
    if (year === null) return void 0;
    return subscribeRecapFlags(read);
  }, [appKey, locale]);
  return badge;
}

exports.RECAP_FLAG_EVENT = RECAP_FLAG_EVENT;
exports.RECAP_IMAGE_HEIGHT = RECAP_IMAGE_HEIGHT;
exports.RECAP_IMAGE_WIDTH = RECAP_IMAGE_WIDTH;
exports.RECAP_MAX_POLLS = RECAP_MAX_POLLS;
exports.RecapCardFace = RecapCardFace;
exports.RecapLauncher = RecapLauncher;
exports.RecapPanel = RecapPanel;
exports.RecapSpotlight = RecapSpotlight;
exports.RecapStory = RecapStory;
exports.RecapTeasers = RecapTeasers;
exports.RecapYearMark = RecapYearMark;
exports.asRecap = asRecap;
exports.cardColours = cardColours;
exports.cardFileName = cardFileName;
exports.clampIndex = clampIndex;
exports.downloadBlob = downloadBlob;
exports.isRecapComputing = isRecapComputing;
exports.launcherDismissKey = launcherDismissKey;
exports.luminance = luminance;
exports.normaliseRecapResult = normaliseRecapResult;
exports.paintRecapCard = paintRecapCard;
exports.periodText = periodText;
exports.readFlag = readFlag;
exports.recapBrandFromTenant = recapBrandFromTenant;
exports.recapLabels = recapLabels;
exports.recapPollDelay = recapPollDelay;
exports.recapSeasonYear = recapSeasonYear;
exports.recapSeenKey = recapSeenKey;
exports.renderRecapCardPng = renderRecapCardPng;
exports.shareRecapImage = shareRecapImage;
exports.spotlightSeenKey = spotlightSeenKey;
exports.statusText = statusText;
exports.subscribeRecapFlags = subscribeRecapFlags;
exports.teaserCards = teaserCards;
exports.textOn = textOn;
exports.useRecapNavBadge = useRecapNavBadge;
exports.useRecapSeason = useRecapSeason;
exports.visibleCards = visibleCards;
exports.wrapText = wrapText;
exports.writeFlag = writeFlag;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
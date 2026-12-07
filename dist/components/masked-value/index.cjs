'use strict';

var react = require('react');
var lucideReact = require('lucide-react');
var jsxRuntime = require('react/jsx-runtime');

// src/components/masked-value/masked-value.tsx
function MaskedValue({
  masked,
  canReveal = false,
  onReveal,
  hideAfterMs = 3e4,
  className,
  valueClassName,
  labels
}) {
  const [full, setFull] = react.useState(null);
  const [loading, setLoading] = react.useState(false);
  const [failed, setFailed] = react.useState(false);
  const timer = react.useRef(null);
  react.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  react.useEffect(() => {
    setFull(null);
    setFailed(false);
  }, [masked]);
  const showLabel = labels?.show ?? "Show full value";
  const hideLabel = labels?.hide ?? "Hide value";
  const failedLabel = labels?.failed ?? "Could not show the value";
  async function toggle() {
    if (full !== null) {
      setFull(null);
      return;
    }
    if (!onReveal || loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const value = await onReveal();
      setFull(value);
      if (hideAfterMs > 0) {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setFull(null), hideAfterMs);
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  const shown = full ?? masked;
  const allowed = canReveal && !!onReveal;
  return /* @__PURE__ */ jsxRuntime.jsxs("span", { className: className ?? "inline-flex items-center gap-1.5", children: [
    /* @__PURE__ */ jsxRuntime.jsx("code", { className: valueClassName ?? "text-xs", "aria-live": "polite", children: shown }),
    allowed && /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        onClick: toggle,
        disabled: loading,
        "aria-label": full !== null ? hideLabel : showLabel,
        title: failed ? failedLabel : full !== null ? hideLabel : showLabel,
        "aria-pressed": full !== null,
        className: "inline-flex h-7 w-7 items-center justify-center rounded-md text-current opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:hover:bg-white/10",
        children: loading ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : full !== null ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.EyeOff, { className: "h-4 w-4", "aria-hidden": true }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Eye, { className: failed ? "h-4 w-4 text-red-600" : "h-4 w-4", "aria-hidden": true })
      }
    )
  ] });
}

exports.MaskedValue = MaskedValue;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
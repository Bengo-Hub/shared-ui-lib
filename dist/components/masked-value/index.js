import { useState, useRef, useEffect } from 'react';
import { Loader2, EyeOff, Eye } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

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
  const [full, setFull] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  useEffect(() => {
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
  return /* @__PURE__ */ jsxs("span", { className: className ?? "inline-flex items-center gap-1.5", children: [
    /* @__PURE__ */ jsx("code", { className: valueClassName ?? "text-xs", "aria-live": "polite", children: shown }),
    allowed && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: toggle,
        disabled: loading,
        "aria-label": full !== null ? hideLabel : showLabel,
        title: failed ? failedLabel : full !== null ? hideLabel : showLabel,
        "aria-pressed": full !== null,
        className: "inline-flex h-7 w-7 items-center justify-center rounded-md text-current opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:hover:bg-white/10",
        children: loading ? /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : full !== null ? /* @__PURE__ */ jsx(EyeOff, { className: "h-4 w-4", "aria-hidden": true }) : /* @__PURE__ */ jsx(Eye, { className: failed ? "h-4 w-4 text-red-600" : "h-4 w-4", "aria-hidden": true })
      }
    )
  ] });
}

export { MaskedValue };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map
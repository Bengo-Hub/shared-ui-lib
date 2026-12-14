'use strict';

var react = require('react');
var lucideReact = require('lucide-react');
var jsxRuntime = require('react/jsx-runtime');
var reactQuery = require('@tanstack/react-query');

// src/components/signature/signature-api.ts
var SIGNATURE_API_PATHS = {
  /** GET meta, PUT `{ signature_data_url }`, DELETE. */
  me: "/api/v1/auth/me/signature",
  /** GET the PNG (private, ETag = version). */
  meImage: "/api/v1/auth/me/signature/image"
};
var SignatureApiError = class extends Error {
  constructor(status, message) {
    super(message);
    this.name = "SignatureApiError";
    this.status = status;
  }
};
function joinUrl(base, path) {
  return `${base.replace(/\/+$/, "")}${path}`;
}
async function request(config, path, init = {}) {
  const token = await config.getAccessToken();
  if (!token) throw new SignatureApiError(401, "Not signed in");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(joinUrl(config.authApiBase, path), { ...init, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.clone().json();
      message = body.message || body.error || message;
    } catch {
    }
    throw new SignatureApiError(res.status, message);
  }
  return res;
}
async function fetchMySignatureMeta(config) {
  const res = await request(config, SIGNATURE_API_PATHS.me, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const body = await res.json();
  const meta = body.data ?? body;
  return {
    exists: !!meta.exists,
    version: meta.version || void 0,
    updated_at: meta.updated_at || void 0
  };
}
async function fetchMySignatureImage(config, version) {
  const path = version ? `${SIGNATURE_API_PATHS.meImage}?v=${encodeURIComponent(version)}` : SIGNATURE_API_PATHS.meImage;
  const res = await request(config, path, { headers: { Accept: "image/png" } });
  return res.blob();
}
async function saveMySignature(config, signatureDataUrl) {
  await request(config, SIGNATURE_API_PATHS.me, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ signature_data_url: signatureDataUrl })
  });
}
async function deleteMySignature(config) {
  await request(config, SIGNATURE_API_PATHS.me, { method: "DELETE" });
}
var MIN_WIDTH = 0.8;
var MAX_WIDTH = 3;
var TRIM_PADDING = 8;
function widthFor(e) {
  if (e.pointerType === "pen" && e.pressure > 0) {
    return MIN_WIDTH + (MAX_WIDTH - MIN_WIDTH) * Math.min(1, e.pressure);
  }
  return 2;
}
function drawStroke(ctx, stroke, color) {
  if (!stroke.length) return;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (stroke.length === 1) {
    const p = stroke[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.w / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  for (let i = 1; i < stroke.length; i++) {
    const prev = stroke[i - 1];
    const cur = stroke[i];
    const before = i > 1 ? stroke[i - 2] : prev;
    const startX = (before.x + prev.x) / 2;
    const startY = (before.y + prev.y) / 2;
    const endX = (prev.x + cur.x) / 2;
    const endY = (prev.y + cur.y) / 2;
    ctx.lineWidth = (prev.w + cur.w) / 2;
    ctx.beginPath();
    ctx.moveTo(i > 1 ? startX : prev.x, i > 1 ? startY : prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, i === stroke.length - 1 ? cur.x : endX, i === stroke.length - 1 ? cur.y : endY);
    ctx.stroke();
  }
}
function exportTrimmed(strokes, color) {
  if (typeof document === "undefined") return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const stroke of strokes) {
    for (const p of stroke) {
      const r = p.w / 2;
      minX = Math.min(minX, p.x - r);
      minY = Math.min(minY, p.y - r);
      maxX = Math.max(maxX, p.x + r);
      maxY = Math.max(maxY, p.y + r);
    }
  }
  if (!Number.isFinite(minX)) return null;
  const scale = Math.max(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  const left = minX - TRIM_PADDING;
  const top = minY - TRIM_PADDING;
  const width = maxX - minX + TRIM_PADDING * 2;
  const height = maxY - minY + TRIM_PADDING * 2;
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.ceil(width * scale));
  out.height = Math.max(1, Math.ceil(height * scale));
  const ctx = out.getContext("2d");
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.translate(-left, -top);
  for (const stroke of strokes) drawStroke(ctx, stroke, color);
  return out.toDataURL("image/png");
}
var SignaturePad = react.forwardRef(function SignaturePad2({
  label = "Signature",
  disabled = false,
  height = 180,
  penColor = "#0f172a",
  showControls = true,
  placeholder = "Sign above the line",
  className,
  onChange
}, ref) {
  const canvasRef = react.useRef(null);
  const strokesRef = react.useRef([]);
  const activeRef = react.useRef(null);
  const onChangeRef = react.useRef(onChange);
  const [empty, setEmpty] = react.useState(true);
  react.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const redraw = react.useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
    for (const stroke of strokesRef.current) drawStroke(ctx, stroke, penColor);
  }, [penColor]);
  const resize = react.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const w = Math.round(canvas.offsetWidth * ratio);
    const h = Math.round(canvas.offsetHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    redraw();
  }, [redraw]);
  react.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    resize();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }
    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [resize]);
  const emit = react.useCallback(() => {
    const isEmpty = strokesRef.current.length === 0;
    setEmpty(isEmpty);
    onChangeRef.current?.(isEmpty ? null : exportTrimmed(strokesRef.current, penColor));
  }, [penColor]);
  const pointFrom = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: widthFor(e) };
  };
  const handlePointerDown = (e) => {
    if (disabled || activeRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    const p = pointFrom(e);
    if (!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke = [p];
    activeRef.current = { id: e.pointerId, stroke };
    strokesRef.current = [...strokesRef.current, stroke];
    redraw();
  };
  const handlePointerMove = (e) => {
    const active = activeRef.current;
    if (!active || active.id !== e.pointerId) return;
    e.preventDefault();
    const native = e.nativeEvent;
    const events = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
    for (const ev of events.length ? events : [native]) {
      const p = pointFrom(ev);
      if (p) active.stroke.push(p);
    }
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    drawStroke(ctx, active.stroke.slice(-(events.length || 1) - 2), penColor);
  };
  const finishStroke = (e) => {
    const active = activeRef.current;
    if (!active || active.id !== e.pointerId) return;
    activeRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    redraw();
    emit();
  };
  const clear = react.useCallback(() => {
    strokesRef.current = [];
    activeRef.current = null;
    redraw();
    emit();
  }, [redraw, emit]);
  const undo = react.useCallback(() => {
    if (!strokesRef.current.length) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    redraw();
    emit();
  }, [redraw, emit]);
  react.useImperativeHandle(
    ref,
    () => ({
      clear,
      undo,
      isEmpty: () => strokesRef.current.length === 0,
      toDataURL: () => strokesRef.current.length ? exportTrimmed(strokesRef.current, penColor) : null
    }),
    [clear, undo, penColor]
  );
  const buttonClass = "inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium hover:bg-accent disabled:pointer-events-none disabled:opacity-50";
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: className ?? "space-y-2", children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        className: `relative rounded-md border border-dashed border-gray-300 bg-white ${disabled ? "cursor-not-allowed opacity-60" : ""}`,
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "canvas",
            {
              ref: canvasRef,
              role: "img",
              "aria-label": `${label}. Sign with a mouse, finger or stylus.`,
              "aria-disabled": disabled,
              className: "block w-full touch-none select-none",
              style: { height, cursor: disabled ? "not-allowed" : "crosshair" },
              onPointerDown: handlePointerDown,
              onPointerMove: handlePointerMove,
              onPointerUp: finishStroke,
              onPointerCancel: finishStroke,
              onLostPointerCapture: finishStroke
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: "pointer-events-none absolute inset-x-6 bottom-8 border-b border-gray-200" }),
          empty && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-gray-400", children: placeholder })
        ]
      }
    ),
    showControls && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-end gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", className: buttonClass, onClick: undo, disabled: disabled || empty, children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Undo2, { className: "h-3.5 w-3.5", "aria-hidden": true }),
        "Undo"
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", className: buttonClass, onClick: clear, disabled: disabled || empty, children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Eraser, { className: "h-3.5 w-3.5", "aria-hidden": true }),
        "Clear"
      ] })
    ] })
  ] });
});
var MY_SIGNATURE_QUERY_KEY = ["codevertex", "my-signature"];
function retryUnlessClientError(failureCount, error) {
  if (error instanceof SignatureApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}
function useMySignature({
  authApiBase,
  getAccessToken,
  userKey,
  enabled = true,
  withImage = true
}) {
  const queryClient = reactQuery.useQueryClient();
  const config = { authApiBase, getAccessToken, userKey };
  const baseKey = [...MY_SIGNATURE_QUERY_KEY, authApiBase, userKey ?? ""];
  const active = enabled && !!authApiBase;
  const metaQuery = reactQuery.useQuery({
    queryKey: [...baseKey, "meta"],
    queryFn: () => fetchMySignatureMeta(config),
    enabled: active,
    staleTime: 5 * 6e4,
    retry: retryUnlessClientError,
    retryDelay: (attempt) => Math.min(1e3 * 2 ** attempt, 8e3)
  });
  const meta = metaQuery.data;
  const exists = !!meta?.exists;
  const version = meta?.version;
  const imageQuery = reactQuery.useQuery({
    queryKey: [...baseKey, "image", version ?? meta?.updated_at ?? ""],
    queryFn: () => fetchMySignatureImage(config, version),
    enabled: active && withImage && exists,
    staleTime: Infinity,
    gcTime: 10 * 6e4,
    retry: retryUnlessClientError,
    retryDelay: (attempt) => Math.min(1e3 * 2 ** attempt, 8e3)
  });
  const blob = exists ? imageQuery.data : void 0;
  const [imageUrl, setImageUrl] = react.useState(null);
  react.useEffect(() => {
    if (!blob) {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  const invalidate = react.useCallback(
    () => queryClient.invalidateQueries({ queryKey: [...MY_SIGNATURE_QUERY_KEY, authApiBase] }),
    [queryClient, authApiBase]
  );
  const saveMutation = reactQuery.useMutation({
    mutationFn: (dataUrl) => saveMySignature(config, dataUrl),
    onSuccess: invalidate
  });
  const removeMutation = reactQuery.useMutation({
    mutationFn: () => deleteMySignature(config),
    onSuccess: async () => {
      queryClient.setQueryData([...baseKey, "meta"], { exists: false });
      await invalidate();
    }
  });
  const { mutateAsync: saveAsync } = saveMutation;
  const { mutateAsync: removeAsync } = removeMutation;
  const { refetch: refetchMeta } = metaQuery;
  const save = react.useCallback(
    async (dataUrl) => {
      await saveAsync(dataUrl);
    },
    [saveAsync]
  );
  const remove = react.useCallback(async () => {
    await removeAsync();
  }, [removeAsync]);
  const refetch = react.useCallback(() => {
    void refetchMeta();
  }, [refetchMeta]);
  return {
    meta,
    exists,
    version,
    updatedAt: meta?.updated_at,
    imageUrl,
    isLoading: active && metaQuery.isLoading,
    isImageLoading: active && withImage && exists && imageQuery.isLoading,
    isReady: metaQuery.isSuccess,
    error: metaQuery.error ?? null,
    save,
    remove,
    isSaving: saveMutation.isPending,
    isRemoving: removeMutation.isPending,
    refetch
  };
}
function SignatureDialog({
  open,
  onClose,
  title,
  description,
  role = "dialog",
  busy = false,
  className,
  children,
  footer
}) {
  const titleId = react.useId();
  const descId = react.useId();
  react.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);
  if (!open) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center",
      role,
      "aria-modal": "true",
      "aria-labelledby": titleId,
      "aria-describedby": description ? descId : void 0,
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(
          "div",
          {
            className: "fixed inset-0 bg-black/60 backdrop-blur-sm",
            onClick: () => {
              if (role === "dialog" && !busy) onClose();
            }
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "div",
          {
            className: className ?? "relative z-50 mx-4 w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg",
            children: [
              /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxRuntime.jsx("h2", { id: titleId, className: "flex items-center gap-2 text-lg font-semibold", children: title }),
                description && /* @__PURE__ */ jsxRuntime.jsx("p", { id: descId, className: "text-sm text-muted-foreground", children: description })
              ] }),
              children,
              footer && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex flex-wrap justify-end gap-2 pt-2", children: footer })
            ]
          }
        )
      ]
    }
  );
}
var signatureButtonClasses = {
  outline: "inline-flex items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50",
  primary: "inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50",
  ghost: "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50",
  danger: "inline-flex items-center justify-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:pointer-events-none disabled:opacity-50",
  dangerOutline: "inline-flex items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-red-950/40"
};

// src/components/signature/signature-image.ts
var SIGNATURE_MAX_SIDE = 1200;
var SIGNATURE_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
var SIGNATURE_UPLOAD_ACCEPT = "image/png,image/jpeg";
async function imageFileToPngDataUrl(file) {
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    throw new Error("Pick a PNG or JPG image");
  }
  if (file.size > SIGNATURE_MAX_UPLOAD_BYTES) {
    throw new Error("The image is larger than 5 MB");
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("The image could not be read"));
      el.src = url;
    });
    const scale = Math.min(1, SIGNATURE_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("The image could not be read");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
function isSignatureCaptureReady(value) {
  return !!value && (value.useSaved || !!value.dataUrl);
}
function SavedSignatureField({
  authApiBase,
  getAccessToken,
  userKey,
  mode = "capture",
  onChange,
  label = "Signature",
  disabled = false,
  allowUpload = true,
  allowDelete,
  defaultSaveToProfile = true,
  padHeight = 180,
  onSaved,
  onDeleted,
  onError,
  className
}) {
  const sig = useMySignature({ authApiBase, getAccessToken, userKey });
  const canDelete = allowDelete ?? mode === "manage";
  const [editing, setEditing] = react.useState(false);
  const [source, setSource] = react.useState("draw");
  const [dataUrl, setDataUrl] = react.useState(null);
  const [saveToProfile, setSaveToProfile] = react.useState(defaultSaveToProfile);
  const [confirmDelete, setConfirmDelete] = react.useState(false);
  const [message, setMessage] = react.useState(null);
  const padRef = react.useRef(null);
  const fileRef = react.useRef(null);
  const onChangeRef = react.useRef(onChange);
  react.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const hasSaved = sig.exists;
  const showEditor = !hasSaved || editing;
  react.useEffect(() => {
    if (!sig.isReady) return;
    if (!hasSaved) setEditing(false);
  }, [sig.isReady, hasSaved]);
  react.useEffect(() => {
    if (mode !== "capture") return;
    if (!sig.isReady && dataUrl) {
      onChangeRef.current?.({ useSaved: false, dataUrl, saveToProfile });
    } else if (!sig.isReady) {
      onChangeRef.current?.(null);
    } else if (hasSaved && !editing) {
      onChangeRef.current?.({ useSaved: true, saveToProfile: false });
    } else if (dataUrl) {
      onChangeRef.current?.({ useSaved: false, dataUrl, saveToProfile });
    } else {
      onChangeRef.current?.(null);
    }
  }, [mode, sig.isReady, hasSaved, editing, dataUrl, saveToProfile]);
  const fail = react.useCallback(
    (text) => {
      setMessage({ kind: "error", text });
      onError?.(text);
    },
    [onError]
  );
  const resetEditor = () => {
    setDataUrl(null);
    setSource("draw");
    padRef.current?.clear();
    if (fileRef.current) fileRef.current.value = "";
  };
  const pickSource = (next) => {
    if (next === source) return;
    setSource(next);
    setDataUrl(null);
    if (fileRef.current) fileRef.current.value = "";
  };
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);
    try {
      setDataUrl(await imageFileToPngDataUrl(file));
    } catch (err) {
      setDataUrl(null);
      fail(err instanceof Error ? err.message : "The image could not be read");
    }
  };
  const handleSave = async () => {
    const value = source === "draw" ? padRef.current?.toDataURL() ?? dataUrl : dataUrl;
    if (!value) {
      fail(source === "draw" ? "Draw your signature first" : "Pick an image first");
      return;
    }
    setMessage(null);
    try {
      await sig.save(value);
      resetEditor();
      setEditing(false);
      setMessage({ kind: "ok", text: "Signature saved" });
      onSaved?.();
    } catch {
      fail("Could not save the signature. Try again.");
    }
  };
  const handleDelete = async () => {
    setMessage(null);
    try {
      await sig.remove();
      setConfirmDelete(false);
      resetEditor();
      setEditing(false);
      setMessage({ kind: "ok", text: "Signature deleted" });
      onDeleted?.();
    } catch {
      setConfirmDelete(false);
      fail("Could not delete the signature. Try again.");
    }
  };
  if (sig.isLoading) {
    return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: className ?? "flex items-center gap-2 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
      "Loading your signature..."
    ] });
  }
  const tabClass = (active) => `rounded-md px-3 py-1 text-xs font-medium transition-colors ${active ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: className ?? "space-y-3", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm font-medium", children: label }),
      hasSaved && sig.updatedAt && !showEditor && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-xs text-muted-foreground", children: [
        "Saved ",
        new Date(sig.updatedAt).toLocaleDateString()
      ] })
    ] }),
    sig.error && !sig.isReady && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-2 text-sm text-red-600", children: [
      "Could not load your saved signature.",
      /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: signatureButtonClasses.ghost, onClick: sig.refetch, children: "Retry" })
    ] }),
    hasSaved && !showEditor && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex h-32 items-center justify-center rounded-md border border-border bg-white p-2", children: sig.isImageLoading ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-5 w-5 animate-spin text-gray-400", "aria-hidden": true }) : sig.imageUrl ? /* @__PURE__ */ jsxRuntime.jsx(
        "img",
        {
          src: sig.imageUrl,
          alt: `${label} on file`,
          className: "max-h-28 max-w-full object-contain"
        }
      ) : /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-xs text-gray-400", children: "The signature image is not available right now" }) }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        mode === "capture" && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "mr-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400", children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.CheckCircle2, { className: "h-3.5 w-3.5", "aria-hidden": true }),
          "Using your saved signature"
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            className: signatureButtonClasses.outline,
            onClick: () => {
              setMessage(null);
              setEditing(true);
            },
            disabled,
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(lucideReact.PenLine, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              "Replace"
            ]
          }
        ),
        canDelete && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            className: signatureButtonClasses.dangerOutline,
            onClick: () => setConfirmDelete(true),
            disabled: disabled || sig.isRemoving,
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Trash2, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              "Delete permanently"
            ]
          }
        )
      ] })
    ] }),
    showEditor && (sig.isReady || !!sig.error) && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
      allowUpload && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "inline-flex rounded-lg bg-muted p-0.5", role: "tablist", "aria-label": "How to add your signature", children: [
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": source === "draw",
            className: tabClass(source === "draw"),
            onClick: () => pickSource("draw"),
            disabled,
            children: "Draw"
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": source === "upload",
            className: tabClass(source === "upload"),
            onClick: () => pickSource("upload"),
            disabled,
            children: "Upload image"
          }
        )
      ] }),
      source === "draw" ? /* @__PURE__ */ jsxRuntime.jsx(
        SignaturePad,
        {
          ref: padRef,
          label,
          disabled,
          height: padHeight,
          onChange: setDataUrl
        }
      ) : /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex h-32 items-center justify-center rounded-md border border-dashed border-gray-300 bg-white p-2", children: dataUrl ? /* @__PURE__ */ jsxRuntime.jsx("img", { src: dataUrl, alt: "Chosen signature", className: "max-h-28 max-w-full object-contain" }) : /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-xs text-gray-400", children: "A PNG with a clear background works best" }) }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            ref: fileRef,
            type: "file",
            accept: SIGNATURE_UPLOAD_ACCEPT,
            className: "hidden",
            onChange: handleFile,
            disabled
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            className: signatureButtonClasses.outline,
            onClick: () => fileRef.current?.click(),
            disabled,
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Upload, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              dataUrl ? "Pick another image" : "Pick a PNG or JPG"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        mode === "capture" && /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "mr-auto flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              type: "checkbox",
              className: "h-4 w-4 rounded border-input",
              checked: saveToProfile,
              onChange: (e) => setSaveToProfile(e.target.checked),
              disabled
            }
          ),
          hasSaved ? "Replace my saved signature with this one" : "Save to my account for next time"
        ] }),
        hasSaved && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            className: signatureButtonClasses.ghost,
            onClick: () => {
              resetEditor();
              setEditing(false);
            },
            disabled: disabled || sig.isSaving,
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              mode === "capture" ? "Use saved" : "Cancel"
            ]
          }
        ),
        mode === "manage" && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            className: signatureButtonClasses.primary,
            onClick: handleSave,
            disabled: disabled || !dataUrl || sig.isSaving,
            children: [
              sig.isSaving ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Save, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              "Save signature"
            ]
          }
        )
      ] })
    ] }),
    message && /* @__PURE__ */ jsxRuntime.jsx(
      "p",
      {
        role: message.kind === "error" ? "alert" : "status",
        className: `text-xs ${message.kind === "error" ? "text-red-600" : "text-emerald-700 dark:text-emerald-400"}`,
        children: message.text
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsx(
      SignatureDialog,
      {
        open: confirmDelete,
        onClose: () => setConfirmDelete(false),
        role: "alertdialog",
        busy: sig.isRemoving,
        title: "Delete your saved signature?",
        description: "This removes it from your account for good, in every Codevertex app. Documents you already signed keep their copy. You will be asked to sign again next time.",
        footer: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              className: signatureButtonClasses.outline,
              onClick: () => setConfirmDelete(false),
              disabled: sig.isRemoving,
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", className: signatureButtonClasses.danger, onClick: handleDelete, disabled: sig.isRemoving, children: [
            sig.isRemoving && /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Loader2, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }),
            "Delete permanently"
          ] })
        ] })
      }
    )
  ] });
}
var SIGNATURE_PROMPT_DISMISS_KEY = "codevertex:signature-request-dismissed";
function readDismissed(key) {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
function SignatureRequestPrompt({
  authApiBase,
  getAccessToken,
  userKey,
  enabled = false,
  title = "Add your signature",
  description = "Sign once and it goes on the approvals and documents you issue in every Codevertex app. You can replace or delete it on your profile at any time.",
  dismissKey = SIGNATURE_PROMPT_DISMISS_KEY,
  onSaved
}) {
  const key = userKey ? `${dismissKey}:${userKey}` : dismissKey;
  const [dismissed, setDismissed] = react.useState(true);
  react.useEffect(() => {
    setDismissed(readDismissed(key));
  }, [key]);
  const sig = useMySignature({
    authApiBase,
    getAccessToken,
    userKey,
    enabled: enabled && !dismissed,
    withImage: false
  });
  const open = enabled && !dismissed && sig.isReady && !sig.exists;
  const dismiss = () => {
    try {
      sessionStorage.setItem(key, "1");
    } catch {
    }
    setDismissed(true);
  };
  return /* @__PURE__ */ jsxRuntime.jsx(
    SignatureDialog,
    {
      open,
      onClose: dismiss,
      className: "relative z-50 mx-4 w-full max-w-lg space-y-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg",
      title: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.PenLine, { className: "h-5 w-5 text-primary", "aria-hidden": true }),
        title
      ] }),
      description,
      footer: /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: signatureButtonClasses.ghost, onClick: dismiss, children: "Not now" }),
      children: /* @__PURE__ */ jsxRuntime.jsx(
        SavedSignatureField,
        {
          authApiBase,
          getAccessToken,
          userKey,
          mode: "manage",
          label: "Your signature",
          onSaved
        }
      )
    }
  );
}

exports.MY_SIGNATURE_QUERY_KEY = MY_SIGNATURE_QUERY_KEY;
exports.SIGNATURE_API_PATHS = SIGNATURE_API_PATHS;
exports.SIGNATURE_MAX_SIDE = SIGNATURE_MAX_SIDE;
exports.SIGNATURE_MAX_UPLOAD_BYTES = SIGNATURE_MAX_UPLOAD_BYTES;
exports.SIGNATURE_PROMPT_DISMISS_KEY = SIGNATURE_PROMPT_DISMISS_KEY;
exports.SIGNATURE_UPLOAD_ACCEPT = SIGNATURE_UPLOAD_ACCEPT;
exports.SavedSignatureField = SavedSignatureField;
exports.SignatureApiError = SignatureApiError;
exports.SignaturePad = SignaturePad;
exports.SignatureRequestPrompt = SignatureRequestPrompt;
exports.deleteMySignature = deleteMySignature;
exports.fetchMySignatureImage = fetchMySignatureImage;
exports.fetchMySignatureMeta = fetchMySignatureMeta;
exports.imageFileToPngDataUrl = imageFileToPngDataUrl;
exports.isSignatureCaptureReady = isSignatureCaptureReady;
exports.saveMySignature = saveMySignature;
exports.useMySignature = useMySignature;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
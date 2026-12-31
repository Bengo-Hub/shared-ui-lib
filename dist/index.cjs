'use strict';

var react = require('react');
var jsxRuntime = require('react/jsx-runtime');
var reactDom = require('react-dom');
var lucideReact = require('lucide-react');
var Highlight = require('@tiptap/extension-highlight');
var Link = require('@tiptap/extension-link');
var Mention = require('@tiptap/extension-mention');
var TextAlign = require('@tiptap/extension-text-align');
var extensionTextStyle = require('@tiptap/extension-text-style');
var extensions = require('@tiptap/extensions');
var react$1 = require('@tiptap/react');
var StarterKit = require('@tiptap/starter-kit');
var Image2 = require('@tiptap/extension-image');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var Highlight__default = /*#__PURE__*/_interopDefault(Highlight);
var Link__default = /*#__PURE__*/_interopDefault(Link);
var Mention__default = /*#__PURE__*/_interopDefault(Mention);
var TextAlign__default = /*#__PURE__*/_interopDefault(TextAlign);
var StarterKit__default = /*#__PURE__*/_interopDefault(StarterKit);
var Image2__default = /*#__PURE__*/_interopDefault(Image2);

// src/components/auth/sso-login-modal.tsx
function SSOLoginModal({
  open,
  onOpenChange,
  tenantSlug,
  authUiUrl = "https://accounts.codevertexafrica.com",
  onLoginSuccess,
  onLoginFailed,
  title = "Sign In"
}) {
  const [loginState, setLoginState] = react.useState("loading");
  const [errorMessage2, setErrorMessage] = react.useState("");
  const iframeRef = react.useRef(null);
  const iframeSrc = react.useMemo(() => {
    const params = new URLSearchParams({
      tenant: tenantSlug,
      embed: "true",
      redirect_uri: "postmessage"
    });
    return `${authUiUrl}/login?${params.toString()}`;
  }, [tenantSlug, authUiUrl]);
  const handleMessage = react.useCallback((event) => {
    if (!authUiUrl || !event.origin.includes(new URL(authUiUrl).hostname)) return;
    const data = event.data;
    if (!data || typeof data.type !== "string") return;
    switch (data.type) {
      case "auth:login_success": {
        const result = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          user: data.user
        };
        setLoginState("success");
        onLoginSuccess?.(result);
        setTimeout(() => onOpenChange(false), 300);
        break;
      }
      case "auth:login_failed":
        setErrorMessage(data.error || "Login failed");
        setLoginState("failed");
        onLoginFailed?.(data.error || "Login failed");
        break;
      case "auth:resize":
        if (iframeRef.current && data.height) {
          iframeRef.current.style.height = `${data.height}px`;
        }
        break;
    }
  }, [authUiUrl, onLoginSuccess, onLoginFailed, onOpenChange]);
  react.useEffect(() => {
    if (open) {
      window.addEventListener("message", handleMessage);
      setLoginState("loading");
      setErrorMessage("");
    }
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [open, handleMessage]);
  const handleIframeLoad = react.useCallback(() => {
    if (loginState === "loading") {
      setLoginState("ready");
    }
  }, [loginState]);
  if (!open) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center", children: [
    /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        className: "absolute inset-0 bg-black/50",
        onClick: () => onOpenChange(false)
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-between px-6 py-4 border-b", children: [
        /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "text-lg font-semibold", children: title }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            onClick: () => onOpenChange(false),
            className: "p-2 rounded-full hover:bg-gray-100 transition-colors",
            "aria-label": "Close",
            children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18" }),
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 6 12 12" })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex-1 min-h-0 relative", children: loginState === "failed" ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center justify-center py-12 px-6 text-center", children: [
        /* @__PURE__ */ jsxRuntime.jsx("div", { className: "w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "text-red-600", children: [
          /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "10" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m15 9-6 6" }),
          /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m9 9 6 6" })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-lg font-semibold mb-2", children: "Login Failed" }),
        /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-gray-600", children: errorMessage2 }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            onClick: () => {
              setLoginState("loading");
              setErrorMessage("");
            },
            className: "mt-6 px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors",
            children: "Try Again"
          }
        )
      ] }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        loginState === "loading" && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-white z-10", children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: "w-8 h-8 border-2 border-gray-300 border-t-black rounded-full animate-spin" }),
          /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-gray-500", children: "Loading login..." })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "iframe",
          {
            ref: iframeRef,
            src: iframeSrc,
            className: "w-full border-0",
            style: { height: "450px" },
            title: "Login",
            onLoad: handleIframeLoad
          }
        )
      ] }) })
    ] })
  ] });
}
var DEFAULT_TREASURY_UI_URL = globalThis.process?.env?.NEXT_PUBLIC_TREASURY_UI_URL || "https://books.codevertexafrica.com";
var DEFAULT_TIMEOUT_MS = 10 * 60 * 1e3;
function TreasuryPaymentModal({
  open,
  onOpenChange,
  paymentIntentId,
  tenantSlug,
  amount,
  currency = "KES",
  description,
  allowedMethods,
  treasuryUiUrl = DEFAULT_TREASURY_UI_URL,
  initiateUrl,
  customerEmail,
  referenceId,
  referenceType,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  onPaymentConfirmed,
  onPaymentFailed
}) {
  const [paymentState, setPaymentState] = react.useState("loading");
  const [paymentResult, setPaymentResult] = react.useState(null);
  const [errorMessage2, setErrorMessage] = react.useState("");
  const iframeRef = react.useRef(null);
  const timeoutRef = react.useRef(null);
  const dialogRef = react.useRef(null);
  const titleId = react.useId();
  const descriptionId = react.useId();
  const iframeSrc = react.useMemo(() => {
    const params = new URLSearchParams({
      intent_id: paymentIntentId,
      tenant: tenantSlug,
      amount: String(amount),
      currency,
      embed: "true"
    });
    if (description) params.set("description", description);
    if (allowedMethods) params.set("gateways", allowedMethods);
    if (initiateUrl) params.set("initiate_url", initiateUrl);
    if (customerEmail) params.set("email", customerEmail);
    if (referenceId) params.set("reference_id", referenceId);
    if (referenceType) params.set("reference_type", referenceType);
    params.set("redirect_url", `${treasuryUiUrl}/pay/success?embed=true&intent_id=${encodeURIComponent(paymentIntentId)}&amount=${amount}`);
    return `${treasuryUiUrl}/pay?${params.toString()}`;
  }, [paymentIntentId, tenantSlug, amount, currency, description, allowedMethods, treasuryUiUrl, initiateUrl, customerEmail, referenceId, referenceType]);
  const processedRef = react.useRef(false);
  const [attempt, setAttempt] = react.useState(0);
  const onConfirmedRef = react.useRef(onPaymentConfirmed);
  const onFailedRef = react.useRef(onPaymentFailed);
  onConfirmedRef.current = onPaymentConfirmed;
  onFailedRef.current = onPaymentFailed;
  const handleMessage = react.useCallback((event) => {
    try {
      const expectedOrigin = new URL(treasuryUiUrl).origin;
      if (event.origin !== expectedOrigin) return;
    } catch {
      return;
    }
    const data = event.data;
    if (!data || typeof data.type !== "string") return;
    switch (data.type) {
      case "treasury:payment_initiated":
        setPaymentState("checkout");
        break;
      case "treasury:payment_confirmed": {
        if (processedRef.current) return;
        processedRef.current = true;
        const result = {
          intentId: data.intentId,
          amount: data.amount,
          reference: data.reference,
          channel: data.channel
        };
        setPaymentResult(result);
        setPaymentState("confirmed");
        onConfirmedRef.current?.(result);
        break;
      }
      case "treasury:payment_failed":
        setErrorMessage(data.error || "Payment failed");
        setPaymentState("failed");
        onFailedRef.current?.(data.error || "Payment failed");
        break;
      case "treasury:resize":
        if (iframeRef.current && data.height) {
          iframeRef.current.style.height = `${data.height}px`;
        }
        break;
    }
  }, [treasuryUiUrl]);
  react.useEffect(() => {
    if (open) {
      window.addEventListener("message", handleMessage);
      setPaymentState("loading");
      setPaymentResult(null);
      setErrorMessage("");
      processedRef.current = false;
      if (timeoutMs > 0) {
        timeoutRef.current = setTimeout(() => {
          if (processedRef.current) return;
          setPaymentState("expired");
          onFailedRef.current?.("Payment session expired. Please try again.");
        }, timeoutMs);
      }
    }
    return () => {
      window.removeEventListener("message", handleMessage);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [open, handleMessage, timeoutMs]);
  react.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    dialogRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        onOpenChange(false);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll('button, a[href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open]);
  const handleIframeLoad = react.useCallback(() => {
    if (paymentState === "loading") {
      setPaymentState("checkout");
    }
  }, [paymentState]);
  const statusText2 = paymentState === "loading" ? "Loading payment options." : paymentState === "checkout" ? "Payment options are ready." : paymentState === "confirmed" ? "Payment successful." : paymentState === "failed" ? `Payment failed. ${errorMessage2}` : "Payment session expired.";
  if (!open) return null;
  if (typeof document === "undefined") return null;
  const actionButton = "mt-6 min-h-11 px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  return reactDom.createPortal(
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4", children: [
      /* @__PURE__ */ jsxRuntime.jsx(
        "div",
        {
          "aria-hidden": "true",
          className: "absolute inset-0 bg-black/50",
          onClick: () => onOpenChange(false)
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsxs(
        "div",
        {
          ref: dialogRef,
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": titleId,
          "aria-describedby": descriptionId,
          tabIndex: -1,
          className: "relative w-full sm:max-w-lg bg-card text-card-foreground rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90dvh] outline-none",
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-border bg-card shrink-0", children: [
              /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0 mr-3", children: [
                /* @__PURE__ */ jsxRuntime.jsx("h2", { id: titleId, className: "text-base sm:text-lg font-semibold text-foreground truncate", children: "Complete Payment" }),
                /* @__PURE__ */ jsxRuntime.jsxs("p", { id: descriptionId, className: "text-xs sm:text-sm text-muted-foreground truncate", children: [
                  currency,
                  " ",
                  amount.toLocaleString(),
                  description && `, ${description}`
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onOpenChange(false),
                  className: "shrink-0 inline-flex items-center justify-center min-h-11 min-w-11 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "aria-label": "Close payment",
                  children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { "aria-hidden": "true", focusable: "false", xmlns: "http://www.w3.org/2000/svg", width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
                    /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18" }),
                    /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 6 12 12" })
                  ] })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx("p", { role: "status", "aria-live": "polite", "aria-atomic": "true", className: "sr-only", children: statusText2 }),
            /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex-1 min-h-0 overflow-y-auto relative", children: paymentState === "expired" ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center justify-center py-12 px-6 text-center", children: [
              /* @__PURE__ */ jsxRuntime.jsx("div", { "aria-hidden": "true", className: "w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "text-amber-700", children: [
                /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "10" }),
                /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "12 6 12 12 16 14" })
              ] }) }),
              /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-lg font-semibold mb-2 text-foreground", children: "Payment Session Expired" }),
              /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-muted-foreground", children: "Your payment session has timed out. Please close this dialog and try again." }),
              /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: () => onOpenChange(false), className: actionButton, children: "Close" })
            ] }) : paymentState === "confirmed" && paymentResult ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center justify-center py-12 px-6 text-center", children: [
              /* @__PURE__ */ jsxRuntime.jsx("div", { "aria-hidden": "true", className: "w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "text-green-700", children: [
                /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" }),
                /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "22 4 12 14.01 9 11.01" })
              ] }) }),
              /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-lg font-semibold mb-2 text-foreground", children: "Payment Successful" }),
              /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-1 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsxRuntime.jsxs("p", { children: [
                  "Amount: ",
                  /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "font-medium text-foreground", children: [
                    currency,
                    " ",
                    paymentResult.amount.toLocaleString()
                  ] })
                ] }),
                paymentResult.reference && /* @__PURE__ */ jsxRuntime.jsxs("p", { children: [
                  "Reference: ",
                  /* @__PURE__ */ jsxRuntime.jsx("span", { className: "font-mono text-foreground", children: paymentResult.reference })
                ] }),
                paymentResult.channel && /* @__PURE__ */ jsxRuntime.jsxs("p", { children: [
                  "Via: ",
                  /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-foreground", children: paymentResult.channel })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: () => onOpenChange(false), className: actionButton, children: "Done" })
            ] }) : paymentState === "failed" ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center justify-center py-12 px-6 text-center", children: [
              /* @__PURE__ */ jsxRuntime.jsx("div", { "aria-hidden": "true", className: "w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "text-red-700", children: [
                /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "12", cy: "12", r: "10" }),
                /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m15 9-6 6" }),
                /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m9 9 6 6" })
              ] }) }),
              /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-lg font-semibold mb-2 text-foreground", children: "Payment Failed" }),
              /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-muted-foreground", children: errorMessage2 }),
              /* @__PURE__ */ jsxRuntime.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setPaymentState("loading");
                    setErrorMessage("");
                    setAttempt((n) => n + 1);
                  },
                  className: actionButton,
                  children: "Try Again"
                }
              )
            ] }) : /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative h-full", children: [
              paymentState === "loading" && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-card z-10", children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
                /* @__PURE__ */ jsxRuntime.jsx("div", { "aria-hidden": "true", className: "w-8 h-8 border-2 border-border border-t-primary rounded-full animate-spin motion-reduce:animate-none" }),
                /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-muted-foreground", children: "Loading payment options..." })
              ] }) }),
              /* @__PURE__ */ jsxRuntime.jsx(
                "iframe",
                {
                  ref: iframeRef,
                  src: iframeSrc,
                  className: "w-full border-0 block",
                  style: { height: "520px", minHeight: "420px" },
                  title: `Complete payment of ${currency} ${amount.toLocaleString()}`,
                  onLoad: handleIframeLoad,
                  allow: "payment"
                },
                attempt
              )
            ] }) })
          ]
        }
      )
    ] }),
    document.body
  );
}
var CASH = { value: "cash", label: "Cash" };
var MPESA_STK = { value: "mpesa", label: "M-Pesa (STK / Paybill)" };
var MPESA_MANUAL = { value: "mpesa_manual", label: "M-Pesa (code)", optionalReferenceLabel: "M-Pesa code" };
var MTN_MOMO_MANUAL = { value: "mtn_momo_manual", label: "MTN MoMo (code)", optionalReferenceLabel: "MTN transaction ID" };
var AIRTEL_MONEY_MANUAL = { value: "airtel_money_manual", label: "Airtel Money (code)", optionalReferenceLabel: "Airtel transaction ID" };
var OTHER_MANUAL = { value: "other_manual", label: "Other", optionalReferenceLabel: "Reference" };
var BANK = { value: "bank", label: "Bank transfer", requiresReference: true };
var CHEQUE = { value: "cheque", label: "Cheque", requiresReference: true };
var CARD = { value: "card", label: "Card" };
var CARD_MANUAL = { value: "card_manual", label: "Card (PDQ)", requiresReference: true };
var PAYSTACK = { value: "paystack", label: "Paystack" };
var STORE_CREDIT = { value: "store_credit", label: "Store credit" };
var CUSTOMER_ADVANCE = { value: "customer_advance", label: "Customer advance" };
var MPESA_B2C = { value: "mpesa_b2c", label: "M-Pesa (send to customer)" };
var MPESA_B2B = { value: "mpesa_b2b", label: "M-Pesa (send to supplier till/paybill)" };
var MTN_MOMO = { value: "mtn_momo", label: "MTN Mobile Money", requiresReference: true };
var AIRTEL_MONEY = { value: "airtel_money", label: "Airtel Money", requiresReference: true };
var BANK_TRANSFER = { value: "bank_transfer", label: "Bank Transfer", requiresReference: true };
var RECEIVE_METHODS = [CASH, MPESA_STK, MPESA_MANUAL, MTN_MOMO_MANUAL, AIRTEL_MONEY_MANUAL, OTHER_MANUAL, BANK, CHEQUE, CARD, PAYSTACK, STORE_CREDIT, MTN_MOMO, AIRTEL_MONEY, BANK_TRANSFER];
var PAYOUT_METHODS = [CASH, MPESA_MANUAL, MTN_MOMO_MANUAL, AIRTEL_MONEY_MANUAL, OTHER_MANUAL, MPESA_B2C, BANK, CHEQUE];
var PAY_SUPPLIER_METHODS = [CASH, MPESA_MANUAL, MTN_MOMO_MANUAL, AIRTEL_MONEY_MANUAL, OTHER_MANUAL, MPESA_B2B, BANK, CHEQUE, CARD, BANK_TRANSFER];
var SETTLE_CREDIT_SALE_METHODS = [CASH, MPESA_MANUAL, MTN_MOMO_MANUAL, AIRTEL_MONEY_MANUAL, OTHER_MANUAL, CARD_MANUAL, BANK, CHEQUE, PAYSTACK, MTN_MOMO, AIRTEL_MONEY, BANK_TRANSFER];
function nowDatetimeLocal() {
  const d = /* @__PURE__ */ new Date();
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}
function datetimeLocalToISO(value) {
  if (!value) return void 0;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? void 0 : d.toISOString();
}
function SettlementModal({
  open,
  mode,
  title,
  subjectName,
  amountLabel,
  amountValue,
  currency = "KES",
  defaultAmount,
  maxAmount,
  allowOverpayment = false,
  methods,
  onSubmit,
  onClose,
  isPending = false,
  extraFields,
  onMethodChange
}) {
  const [amount, setAmount] = react.useState(String(defaultAmount ?? amountValue));
  const [method, setMethod] = react.useState(methods[0]?.value ?? "");
  const onMethodChangeRef = react.useRef(onMethodChange);
  onMethodChangeRef.current = onMethodChange;
  react.useEffect(() => {
    if (method) onMethodChangeRef.current?.(method);
  }, [method]);
  const [reference, setReference] = react.useState("");
  const [effectiveAt, setEffectiveAt] = react.useState(nowDatetimeLocal());
  const [overpaymentAction, setOverpaymentAction] = react.useState("change");
  const [error, setError] = react.useState("");
  const selectedMethod = react.useMemo(() => methods.find((m) => m.value === method), [methods, method]);
  const showReference = !!selectedMethod?.requiresReference || !!selectedMethod?.optionalReferenceLabel || mode === "apply_to_debt";
  if (!open || typeof document === "undefined") return null;
  const fmt = (v) => `${currency} ${v.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const parsedAmount = parseFloat(amount) || 0;
  const overpaid = allowOverpayment && parsedAmount > amountValue + 1e-4;
  const surplus = overpaid ? parsedAmount - amountValue : 0;
  const submit = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    if (typeof maxAmount === "number" && amt > maxAmount + 1e-4) {
      setError(`Amount exceeds ${fmt(maxAmount)}.`);
      return;
    }
    if (selectedMethod?.requiresReference && !reference.trim()) {
      setError("A reference is required for this method.");
      return;
    }
    if (!effectiveAt) {
      setError("Enter the payment date & time.");
      return;
    }
    setError("");
    try {
      await onSubmit({
        amount: amt,
        method: methods.length ? method : void 0,
        reference: reference.trim() || void 0,
        effectiveAt: datetimeLocalToISO(effectiveAt),
        overpaymentAction: overpaid ? overpaymentAction : void 0
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };
  return reactDom.createPortal(
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", onClick: () => !isPending && onClose(), children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: "w-full max-w-xl", onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "bg-white rounded-2xl shadow-xl overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-gray-200", children: [
        /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-base font-bold text-gray-900", children: title }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            onClick: onClose,
            disabled: isPending,
            className: "p-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors disabled:opacity-50",
            "aria-label": "Close",
            children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18" }),
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 6 12 12" })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "p-5 space-y-3", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "rounded-lg bg-gray-50 px-3 py-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntime.jsx("p", { className: "font-semibold text-gray-900", children: subjectName }),
          /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "text-xs text-gray-500", children: [
            amountLabel,
            ": ",
            fmt(amountValue)
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "text-xs font-semibold text-gray-500", children: [
              "Amount (",
              currency,
              ")"
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "number",
                inputMode: "decimal",
                value: amount,
                onChange: (e) => setAmount(e.target.value),
                className: "w-full mt-1 bg-gray-50 border-none rounded-lg py-2 px-3 text-sm focus:ring-1 focus:ring-black"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: "text-xs font-semibold text-gray-500", children: "Payment date & time" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "datetime-local",
                value: effectiveAt,
                max: nowDatetimeLocal(),
                onChange: (e) => setEffectiveAt(e.target.value),
                className: "w-full mt-1 bg-gray-50 border-none rounded-lg py-2 px-3 text-sm focus:ring-1 focus:ring-black"
              }
            )
          ] })
        ] }),
        overpaid && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "text-xs font-medium text-amber-800", children: [
            "This is ",
            fmt(surplus),
            " more than ",
            amountLabel.toLowerCase(),
            ". What should happen to the difference?"
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                onClick: () => setOverpaymentAction("change"),
                className: `flex-1 py-1.5 rounded-md text-xs font-semibold border ${overpaymentAction === "change" ? "bg-black text-white border-black" : "bg-white text-gray-700 border-gray-300"}`,
                children: "Give change"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                onClick: () => setOverpaymentAction("store_credit"),
                className: `flex-1 py-1.5 rounded-md text-xs font-semibold border ${overpaymentAction === "store_credit" ? "bg-black text-white border-black" : "bg-white text-gray-700 border-gray-300"}`,
                children: "Add to store credit"
              }
            )
          ] })
        ] }),
        extraFields,
        (methods.length > 0 || showReference) && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: `grid gap-3 ${methods.length > 0 && showReference ? "grid-cols-2" : "grid-cols-1"}`, children: [
          methods.length > 0 && /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: "text-xs font-semibold text-gray-500", children: "Method" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "select",
              {
                value: method,
                onChange: (e) => setMethod(e.target.value),
                className: "w-full mt-1 bg-gray-50 border-none rounded-lg py-2 px-3 text-sm focus:ring-1 focus:ring-black",
                children: methods.map((m) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: m.value, children: m.label }, m.value))
              }
            )
          ] }),
          showReference && /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "text-xs font-semibold text-gray-500", children: [
              selectedMethod?.optionalReferenceLabel ?? "Reference",
              " ",
              selectedMethod?.requiresReference ? "" : "(optional)"
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                value: reference,
                onChange: (e) => setReference(e.target.value),
                placeholder: selectedMethod?.optionalReferenceLabel ?? "M-Pesa code, cheque no., etc.",
                className: "w-full mt-1 bg-gray-50 border-none rounded-lg py-2 px-3 text-sm focus:ring-1 focus:ring-black"
              }
            )
          ] })
        ] }),
        error && /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-xs text-red-600", children: error }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex gap-2 pt-1", children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              onClick: onClose,
              disabled: isPending,
              className: "flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50",
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsxs(
            "button",
            {
              onClick: submit,
              disabled: isPending,
              className: "flex-1 py-2 rounded-lg bg-black text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2",
              children: [
                isPending && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" }),
                "Confirm"
              ]
            }
          )
        ] })
      ] })
    ] }) }) }),
    document.body
  );
}

// src/components/payments/usable-settlement-methods.ts
var GATEWAY_BACKED_METHODS = /* @__PURE__ */ new Set([
  "mpesa",
  "paystack",
  "mtn_momo",
  "airtel_money",
  "mpesa_b2b",
  "mpesa_b2c",
  "paystack_bank",
  "paystack_mobile"
]);
function usableSettlementMethods(methods, usable) {
  return methods.filter(
    (m) => !GATEWAY_BACKED_METHODS.has(m.value) || !!usable?.collect?.includes(m.value) || !!usable?.payout?.includes(m.value)
  );
}

// src/components/payments/payment-ladder.ts
var MPESA_MANUAL_STEP = "mpesa_manual";
var MANUAL_ENTRY_STEPS = /* @__PURE__ */ new Set([MPESA_MANUAL_STEP]);
var NO_PROMPT_STEPS = /* @__PURE__ */ new Set([MPESA_MANUAL_STEP, "payhero_offline"]);
function isManualEntryStep(step) {
  return !!step && MANUAL_ENTRY_STEPS.has(step);
}
function stringList(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const v of value) {
    if (typeof v === "string" && v.trim() !== "" && !out.includes(v.trim())) out.push(v.trim());
  }
  return out;
}
function normalizePaymentOptions(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  if (!Array.isArray(r.primary) && !Array.isArray(r.standalone)) return null;
  const primary = stringList(r.primary).filter((s) => !MANUAL_ENTRY_STEPS.has(s));
  const ladder = primary.length > 0 ? stringList(r.ladder).filter((s) => !primary.includes(s)) : [];
  const out = { primary, ladder, standalone: stringList(r.standalone) };
  if (primary.length === 0 && out.standalone.length === 0) out.standalone = [MPESA_MANUAL_STEP];
  if (typeof r.context === "string") out.context = r.context;
  if (Array.isArray(r.payhero_methods)) out.payhero_methods = stringList(r.payhero_methods);
  if (typeof r.version === "string") out.version = r.version;
  if (typeof r.source === "string") out.source = r.source;
  return out;
}
function ladderSteps(options) {
  if (!options) return [];
  const out = [];
  for (const s of [...options.primary, ...options.ladder]) if (!out.includes(s)) out.push(s);
  return out;
}
function showsManualStandalone(options) {
  return !!options?.standalone.includes(MPESA_MANUAL_STEP);
}
function paymentOptionsUrl(baseUrl, tenant, context, extra = {}) {
  const qs = new URLSearchParams({ context });
  if (extra.currency) qs.set("currency", extra.currency);
  if (extra.referenceType) qs.set("reference_type", extra.referenceType);
  if (extra.intentId) qs.set("intent_id", extra.intentId);
  return `${baseUrl.replace(/\/+$/, "")}/api/v1/pay/${encodeURIComponent(tenant)}/payment-options?${qs.toString()}`;
}
var DEFAULT_LADDER_BUDGETS = {
  initiateMs: 1e4,
  stkWaitMs: 6e4,
  pollRequestMs: 1e4,
  pollBackoffMs: [3e3, 5e3, 8e3],
  pollCapMs: 15e3,
  maxPollAttempts: 40
};
function pollDelayMs(attempt, budgets = DEFAULT_LADDER_BUDGETS) {
  const seq = budgets.pollBackoffMs.length > 0 ? budgets.pollBackoffMs : [budgets.pollCapMs];
  const n = Math.max(0, Math.floor(attempt));
  if (n < seq.length) return Math.min(seq[n], budgets.pollCapMs);
  let a = seq.length > 1 ? seq[seq.length - 2] : seq[0];
  let b = seq[seq.length - 1];
  for (let i = seq.length; i <= n; i++) {
    const next = Math.min(a + b, budgets.pollCapMs);
    a = b;
    b = next;
    if (b >= budgets.pollCapMs) return budgets.pollCapMs;
  }
  return Math.min(b, budgets.pollCapMs);
}
var defaultScheduler = (fn, ms) => {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
};
function errorMessage(err) {
  if (err instanceof Error && err.message) return err.message;
  return typeof err === "string" && err ? err : "failed";
}
function createLadderRunner(steps, deps) {
  const budgets = { ...DEFAULT_LADDER_BUDGETS, ...deps.budgets };
  const schedule = deps.schedule ?? defaultScheduler;
  let state = { phase: "idle", step: null, index: -1, nextStep: steps[0] ?? null, offerNext: false, attempts: 0 };
  let stopped = false;
  let settled = false;
  let polling = false;
  let initiated = false;
  let runId = 0;
  let cancelPollTimer = null;
  let cancelStkTimer = null;
  let initiateAbort = null;
  let pollAbort = null;
  const done = () => stopped || settled;
  function emit(patch) {
    state = { ...state, ...patch };
    if (!stopped) deps.onState?.(state);
  }
  function clearStepTimers() {
    cancelStkTimer?.();
    cancelStkTimer = null;
    initiateAbort?.abort();
    initiateAbort = null;
  }
  function clearAll() {
    clearStepTimers();
    cancelPollTimer?.();
    cancelPollTimer = null;
    pollAbort?.abort();
    pollAbort = null;
    polling = false;
  }
  function settle() {
    if (settled || stopped) return;
    settled = true;
    clearAll();
    emit({ phase: "succeeded", offerNext: false, error: void 0 });
    deps.onSettled?.();
  }
  function scheduleNextPoll() {
    if (done()) return;
    if (state.attempts >= budgets.maxPollAttempts) {
      polling = false;
      clearStepTimers();
      emit({ phase: "pending", offerNext: false });
      return;
    }
    cancelPollTimer = schedule(() => {
      cancelPollTimer = null;
      void pollOnce();
    }, pollDelayMs(state.attempts, budgets));
  }
  async function pollOnce() {
    if (done()) return;
    const ctrl = new AbortController();
    pollAbort = ctrl;
    const cancelTimeout = schedule(() => ctrl.abort(), budgets.pollRequestMs);
    let result = "pending";
    try {
      result = await deps.poll(ctrl.signal);
    } catch {
      result = "pending";
    } finally {
      cancelTimeout();
      if (pollAbort === ctrl) pollAbort = null;
    }
    if (done()) return;
    emit({ attempts: state.attempts + 1 });
    if (result === "succeeded") {
      settle();
      return;
    }
    if (result === "failed") {
      polling = false;
      clearStepTimers();
      emit({ phase: "step_failed", offerNext: true, error: "failed" });
      return;
    }
    scheduleNextPoll();
  }
  function startPolling() {
    if (polling || done()) return;
    polling = true;
    scheduleNextPoll();
  }
  async function goTo(index) {
    if (done()) return;
    const step = steps[index];
    if (!step) return;
    clearStepTimers();
    const id = ++runId;
    const nextStep = steps[index + 1] ?? null;
    if (MANUAL_ENTRY_STEPS.has(step)) {
      emit({ phase: "manual", step, index, nextStep, offerNext: false, error: void 0 });
      if (initiated) startPolling();
      return;
    }
    emit({ phase: "initiating", step, index, nextStep, offerNext: false, error: void 0 });
    const ctrl = new AbortController();
    initiateAbort = ctrl;
    let timedOut = false;
    const cancelTimeout = schedule(() => {
      timedOut = true;
      ctrl.abort();
    }, budgets.initiateMs);
    let failure = null;
    try {
      await deps.initiate(step, ctrl.signal);
    } catch (err) {
      failure = timedOut ? "timeout" : errorMessage(err);
    } finally {
      cancelTimeout();
      if (initiateAbort === ctrl) initiateAbort = null;
    }
    if (id !== runId || done()) return;
    if (failure === null && timedOut) failure = "timeout";
    if (failure !== null) {
      emit({ phase: "step_failed", offerNext: true, error: failure });
      return;
    }
    initiated = true;
    emit({ phase: "waiting", offerNext: false });
    if (!NO_PROMPT_STEPS.has(step)) {
      cancelStkTimer = schedule(() => {
        cancelStkTimer = null;
        if (id === runId && !done() && state.phase === "waiting") emit({ offerNext: true, error: "no_confirmation" });
      }, budgets.stkWaitMs);
    }
    startPolling();
  }
  return {
    start(step) {
      const index = step ? steps.indexOf(step) : 0;
      void goTo(index < 0 ? 0 : index);
    },
    stepDown() {
      if (state.index + 1 < steps.length) void goTo(state.index + 1);
    },
    markSettled() {
      settle();
    },
    stop() {
      if (stopped) return;
      stopped = true;
      runId++;
      clearAll();
      state = { ...state, phase: "stopped" };
    },
    getState: () => state
  };
}

// src/components/payments/payment-method-labels.ts
var PAYMENT_METHOD_LABELS = {
  cash: "Cash",
  card: "Card",
  card_manual: "Card / PDQ",
  pdq: "Card / PDQ",
  card_terminal: "Card / PDQ",
  cheque: "Cheque",
  bank_transfer: "Bank Transfer",
  bank: "Bank Transfer",
  mpesa: "M-Pesa",
  mpesa_stk: "M-Pesa (STK Push)",
  mpesa_manual: "M-Pesa (Code)",
  mpesa_b2c: "M-Pesa (sent to customer)",
  mpesa_b2b: "M-Pesa (sent to supplier)",
  // Legacy alias: rows captured before 2026-07-13 stored the M-Pesa-Code tender as bare
  // "manual" (backfilled server-side, but keep the label so any straggler still reads right).
  manual: "M-Pesa (Code)",
  // Offline tenders captured by hand like mpesa_manual. other_manual carries a cashier typed
  // payment label, shown as "Other (<label>)" through the second argument below.
  mtn_momo_manual: "MTN MoMo (Code)",
  airtel_money_manual: "Airtel Money (Code)",
  other_manual: "Other",
  paystack: "Paystack",
  wallet: "Wallet",
  cod: "Cash on Delivery",
  mtn_momo: "MTN Mobile Money",
  airtel_money: "Airtel Money",
  // PayHero (treasury gateway since 2026-10-02): cross-border mobile money, card hosted checkout,
  // bank deposits and the offline paybill all run on it.
  mobile_money: "Mobile Money",
  payhero: "PayHero",
  payhero_momo: "Mobile Money (PayHero)",
  payhero_card: "Card (PayHero)",
  payhero_bank: "Bank Deposit (PayHero)",
  payhero_offline: "M-Pesa Paybill (PayHero)",
  store_credit: "Store Credit",
  customer_advance: "Customer Advance",
  on_account: "On Account",
  room_charge: "Room Charge",
  complimentary: "Complimentary",
  insurance: "Insurance",
  loyalty: "Loyalty Points"
};
function getPaymentMethodLabel(method, providerNameOrLabel) {
  if (!method) return "\u2014";
  const base = method === "multiple" ? "Multiple" : PAYMENT_METHOD_LABELS[method] ?? method.replace(/_/g, " ");
  const suffix = providerNameOrLabel?.trim();
  return suffix ? `${base} (${suffix})` : base;
}
var lastGoodOptions = /* @__PURE__ */ new Map();
var OPTIONS_TIMEOUT_MS = 1e4;
function usePaymentOptions(args) {
  const { baseUrl, tenant, context, currency, referenceType, intentId, fetcher, cacheKey, enabled = true } = args;
  const url = !fetcher && baseUrl && tenant ? paymentOptionsUrl(baseUrl, tenant, context, { currency, referenceType, intentId }) : null;
  const key = fetcher ? `fetcher:${cacheKey ?? context}` : url;
  const fetcherRef = react.useRef(fetcher);
  fetcherRef.current = fetcher;
  const [options, setOptions] = react.useState(() => key ? lastGoodOptions.get(key) ?? null : null);
  const [loading, setLoading] = react.useState(false);
  const [error, setError] = react.useState(null);
  const [nonce, setNonce] = react.useState(0);
  react.useEffect(() => {
    if (!enabled || !key) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), OPTIONS_TIMEOUT_MS);
    let cancelled = false;
    setLoading(true);
    const load = async () => {
      if (fetcherRef.current) return fetcherRef.current(ctrl.signal);
      const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`payment options: HTTP ${res.status}`);
      return res.json();
    };
    load().then((raw) => {
      if (cancelled) return;
      const parsed = normalizePaymentOptions(raw);
      if (!parsed) throw new Error("payment options: unexpected answer");
      lastGoodOptions.set(key, parsed);
      setOptions(parsed);
      setError(null);
    }).catch((err) => {
      if (cancelled) return;
      setOptions(lastGoodOptions.get(key) ?? null);
      setError(err instanceof Error ? err.message : "payment options unavailable");
    }).finally(() => {
      clearTimeout(timer);
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [enabled, key, url, nonce]);
  const refetch = react.useCallback(() => setNonce((n) => n + 1), []);
  return { options, loading, error, refetch };
}
function usePaymentLadder(args) {
  const { steps, budgets } = args;
  const latest = react.useRef(args);
  latest.current = args;
  const stepsKey = steps.join(",");
  const runnerRef = react.useRef(null);
  const [state, setState] = react.useState({
    phase: "idle",
    step: null,
    index: -1,
    nextStep: steps[0] ?? null,
    offerNext: false,
    attempts: 0
  });
  react.useEffect(() => {
    const runner = createLadderRunner(stepsKey ? stepsKey.split(",") : [], {
      initiate: (step, signal) => latest.current.initiate(step, signal),
      poll: (signal) => latest.current.poll(signal),
      onSettled: () => latest.current.onSettled?.(),
      onState: setState,
      budgets
    });
    runnerRef.current = runner;
    setState(runner.getState());
    return () => {
      runner.stop();
      if (runnerRef.current === runner) runnerRef.current = null;
    };
  }, [stepsKey]);
  const start = react.useCallback((step) => runnerRef.current?.start(step), []);
  const stepDown = react.useCallback(() => runnerRef.current?.stepDown(), []);
  const markSettled = react.useCallback(() => runnerRef.current?.markSettled(), []);
  return { state, start, stepDown, markSettled };
}
var buttonBase = "inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
var primaryButton = `${buttonBase} bg-primary text-primary-foreground hover:bg-primary/90`;
var secondaryButton = `${buttonBase} border border-border bg-background text-foreground hover:bg-muted`;
function statusText(state, label) {
  const step = state.step ? label(state.step) : "";
  switch (state.phase) {
    case "initiating":
      return `Starting ${step}...`;
    case "waiting":
      return state.offerNext ? `No confirmation from ${step} yet. We are still checking, or you can pay another way.` : `Waiting for you to approve the ${step} payment.`;
    case "step_failed":
      return state.error === "timeout" ? `${step} did not respond in time.` : `${step} did not go through.`;
    case "succeeded":
      return "Payment received.";
    case "pending":
      return "Your payment is pending. We will confirm it as soon as it arrives.";
    default:
      return "";
  }
}
function PaymentLadder({
  options,
  initiate,
  poll,
  onSettled,
  renderManualEntry,
  renderStepDetail,
  labelFor,
  budgets,
  className
}) {
  const steps = ladderSteps(options);
  const standalone = (options?.standalone ?? []).filter((s) => !options?.primary.includes(s));
  const allSteps = [...steps, ...standalone.filter((s) => !steps.includes(s))];
  const label = labelFor ?? ((s) => getPaymentMethodLabel(s));
  const { state, start, stepDown, markSettled } = usePaymentLadder({ steps: allSteps, initiate, poll, onSettled, budgets });
  if (!options) return null;
  const busy = state.phase === "initiating" || state.phase === "waiting" && !state.offerNext;
  const finished = state.phase === "succeeded" || state.phase === "pending";
  const nextInLadder = state.index >= 0 && state.index + 1 < steps.length ? steps[state.index + 1] : null;
  const message = statusText(state, label);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: className ?? "flex flex-col gap-3", children: [
    state.phase === "idle" && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col gap-2", children: [
      options.primary.map((step) => /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", className: primaryButton, onClick: () => start(step), children: [
        "Pay with ",
        label(step)
      ] }, step)),
      standalone.map((step) => /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: secondaryButton, onClick: () => start(step), children: label(step) }, step))
    ] }),
    message && /* @__PURE__ */ jsxRuntime.jsx("p", { role: "status", "aria-live": "polite", className: "text-sm text-muted-foreground", children: message }),
    state.step && !finished && renderStepDetail?.(state.step, state),
    state.phase === "manual" && state.step && isManualEntryStep(state.step) && renderManualEntry?.(state.step, { settle: markSettled }),
    !finished && state.offerNext && nextInLadder && /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: secondaryButton, disabled: busy, onClick: stepDown, children: nextInLadder === MPESA_MANUAL_STEP ? "Enter the M-Pesa code instead" : `Try ${label(nextInLadder)} instead` }),
    state.phase === "step_failed" && !nextInLadder && state.step && /* @__PURE__ */ jsxRuntime.jsxs("button", { type: "button", className: secondaryButton, onClick: () => start(state.step ?? void 0), children: [
      "Try ",
      label(state.step),
      " again"
    ] })
  ] });
}

// src/components/payments/currency.ts
var CURRENCY_META = {
  KES: { code: "KES", name: "Kenyan Shilling", symbol: "Ksh", decimalPlaces: 2 },
  USD: { code: "USD", name: "US Dollar", symbol: "$", decimalPlaces: 2 },
  EUR: { code: "EUR", name: "Euro", symbol: "\u20AC", decimalPlaces: 2 },
  GBP: { code: "GBP", name: "British Pound", symbol: "\xA3", decimalPlaces: 2 },
  UGX: { code: "UGX", name: "Ugandan Shilling", symbol: "USh", decimalPlaces: 0 },
  TZS: { code: "TZS", name: "Tanzanian Shilling", symbol: "TSh", decimalPlaces: 2 },
  ZAR: { code: "ZAR", name: "South African Rand", symbol: "R", decimalPlaces: 2 },
  NGN: { code: "NGN", name: "Nigerian Naira", symbol: "\u20A6", decimalPlaces: 2 },
  GHS: { code: "GHS", name: "Ghanaian Cedi", symbol: "GH\u20B5", decimalPlaces: 2 },
  RWF: { code: "RWF", name: "Rwandan Franc", symbol: "FRw", decimalPlaces: 0 },
  ETB: { code: "ETB", name: "Ethiopian Birr", symbol: "Br", decimalPlaces: 2 },
  EGP: { code: "EGP", name: "Egyptian Pound", symbol: "E\xA3", decimalPlaces: 2 },
  INR: { code: "INR", name: "Indian Rupee", symbol: "\u20B9", decimalPlaces: 2 },
  CNY: { code: "CNY", name: "Chinese Yuan", symbol: "\xA5", decimalPlaces: 2 },
  JPY: { code: "JPY", name: "Japanese Yen", symbol: "\xA5", decimalPlaces: 0 },
  CAD: { code: "CAD", name: "Canadian Dollar", symbol: "C$", decimalPlaces: 2 },
  AUD: { code: "AUD", name: "Australian Dollar", symbol: "A$", decimalPlaces: 2 },
  CHF: { code: "CHF", name: "Swiss Franc", symbol: "CHF", decimalPlaces: 2 },
  AED: { code: "AED", name: "UAE Dirham", symbol: "\u062F.\u0625", decimalPlaces: 2 },
  SAR: { code: "SAR", name: "Saudi Riyal", symbol: "\uFDFC", decimalPlaces: 2 }
};
var SUPPORTED_CURRENCIES = Object.keys(CURRENCY_META);
function decimalPlacesFor(currency) {
  return CURRENCY_META[currency]?.decimalPlaces ?? 2;
}
function formatCurrency(amount, currency = "KES") {
  const dp = decimalPlacesFor(currency);
  try {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency,
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    }).format(Number(amount ?? 0));
  } catch {
    const meta = CURRENCY_META[currency];
    const n = Number(amount ?? 0);
    return `${meta?.symbol ?? currency} ${n.toLocaleString(void 0, { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
  }
}
function formatCompactCurrency(amount, currency = "KES") {
  const n = Number(amount) || 0;
  const abs = Math.abs(n);
  if (abs < 1e3) return formatCurrency(n, currency);
  const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
  for (const [div, suffix] of units) {
    if (abs >= div) {
      const v = n / div;
      const truncated = Math.trunc(v * 10) / 10;
      const s = truncated.toFixed(1).replace(/\.0$/, "");
      return `${currency} ${s}${suffix}`;
    }
  }
  return formatCurrency(n, currency);
}
function normalizeCurrency(code) {
  const c = (code ?? "").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(c) ? c : "";
}
function parseMoneyInput(text) {
  if (text == null) return null;
  let cleaned = String(text).replace(/[\s,_]/g, "").replace(/^[^\d.-]+/, "");
  let multiplier = 1;
  const suffix = /[kmb]$/i.exec(cleaned);
  if (suffix) {
    multiplier = MONEY_SUFFIXES[suffix[0].toLowerCase()];
    cleaned = cleaned.slice(0, -1);
  }
  if (cleaned === "" || cleaned === "." || cleaned === "-") return null;
  if (!/^-?\d*\.?\d*$/.test(cleaned)) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 0) return null;
  return multiplier === 1 ? n : Number((n * multiplier).toPrecision(15));
}
var MONEY_SUFFIXES = { k: 1e3, m: 1e6, b: 1e9 };
function roundMoney(amount, currency) {
  const f = 10 ** decimalPlacesFor(normalizeCurrency(currency) || "KES");
  return Math.round(amount * f) / f;
}
function formatMoneyInputValue(amount, currency) {
  if (amount == null || !Number.isFinite(amount)) return "";
  const dp = decimalPlacesFor(normalizeCurrency(currency) || "KES");
  const rounded = roundMoney(amount, currency);
  const whole = Number.isInteger(rounded);
  return rounded.toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : dp,
    maximumFractionDigits: dp
  });
}
function formatMoneyText(amount, currency) {
  const code = normalizeCurrency(currency) || "KES";
  const v = formatMoneyInputValue(amount ?? 0, code);
  return `${code} ${v}`;
}
function MoneyInput({
  value,
  onChange,
  currency,
  id,
  name,
  placeholder,
  disabled,
  required,
  min,
  max,
  wholeOnly,
  className,
  inputClassName,
  onBlur,
  ...aria
}) {
  const code = normalizeCurrency(currency) || "KES";
  const [text, setText] = react.useState(() => formatMoneyInputValue(value, code));
  const focused = react.useRef(false);
  react.useEffect(() => {
    if (!focused.current) setText(formatMoneyInputValue(value, code));
  }, [value, code]);
  const commit = (raw) => {
    const n = parseMoneyInput(raw);
    if (n == null) return onChange(null);
    onChange(wholeOnly ? Math.round(n) : roundMoney(n, code));
  };
  const outOfRange = value != null && (min != null && value < min || max != null && value > max);
  const dp = wholeOnly ? 0 : decimalPlacesFor(code);
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      className: [
        "flex w-full items-center rounded-xl border border-input bg-background text-sm focus-within:ring-2 focus-within:ring-ring",
        disabled ? "opacity-60" : "",
        className ?? ""
      ].join(" "),
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "select-none pl-3 pr-1 text-muted-foreground tabular-nums", "aria-hidden": "true", children: code }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            id,
            name,
            type: "text",
            inputMode: dp > 0 ? "decimal" : "numeric",
            autoComplete: "off",
            className: [
              "h-10 w-full min-w-0 bg-transparent py-2 pr-3 text-foreground tabular-nums outline-none placeholder:text-muted-foreground",
              inputClassName ?? ""
            ].join(" "),
            value: text,
            placeholder,
            disabled,
            required,
            "aria-label": aria["aria-label"],
            "aria-describedby": aria["aria-describedby"],
            "aria-invalid": aria["aria-invalid"] ?? (outOfRange || void 0),
            "data-currency": code,
            onFocus: () => {
              focused.current = true;
            },
            onChange: (e) => {
              const raw = e.target.value;
              if (raw !== "" && !/^[\d,\s.]*[kmb]?$/i.test(raw)) return;
              setText(raw);
              commit(raw);
            },
            onBlur: () => {
              focused.current = false;
              setText(formatMoneyInputValue(parseMoneyInput(text) == null ? null : value, code));
              onBlur?.();
            }
          }
        )
      ]
    }
  );
}
function AirtelMoneyLogo({ className, style, title = "Airtel Money" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 724.26 729.61", className, style, role: "img", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsxs("g", { transform: "matrix(0.1,0,0,-0.1,-86.672636,774.61335)", fill: "#ff0000", children: [
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 4880,7740 c -14,-4 -47,-8 -73,-9 -104,-2 -440,-87 -562,-141 -11,-5 -42,-18 -70,-29 -73,-28 -266,-120 -296,-142 -14,-9 -37,-21 -52,-24 -15,-4 -27,-11 -27,-15 0,-4 -8,-10 -17,-14 -10,-3 -31,-15 -48,-26 -16,-11 -40,-24 -53,-30 -13,-5 -38,-21 -56,-35 -18,-14 -36,-25 -39,-25 -23,0 -345,-234 -436,-316 -74,-67 -211,-213 -211,-225 0,-3 -9,-17 -21,-30 -30,-34 -120,-176 -146,-229 -11,-25 -33,-69 -47,-99 -49,-100 -69,-209 -64,-336 6,-125 34,-190 119,-276 89,-89 184,-128 334,-136 103,-5 177,3 280,32 33,9 77,20 98,26 21,5 45,13 55,19 23,12 152,70 158,70 18,0 229,129 424,259 129,86 242,161 252,166 9,6 70,42 135,81 65,38 145,84 178,101 33,17 80,42 105,55 25,12 72,34 105,46 33,13 74,30 90,37 17,7 41,18 55,24 39,16 127,32 213,38 186,12 316,-70 383,-242 16,-41 19,-75 19,-195 0,-146 -13,-226 -52,-320 -8,-19 -19,-46 -25,-60 -50,-120 -153,-292 -271,-448 -112,-150 -353,-399 -512,-530 -55,-46 -116,-96 -135,-112 -42,-35 -91,-70 -145,-106 -22,-14 -58,-38 -80,-54 -62,-42 -227,-130 -320,-170 -27,-12 -64,-28 -82,-36 -17,-8 -40,-14 -51,-14 -10,0 -33,-5 -51,-11 -65,-23 -131,21 -131,88 0,82 39,134 285,378 266,264 295,303 295,403 0,103 -49,173 -159,229 -48,25 -66,28 -150,28 -98,0 -155,-14 -226,-57 -16,-10 -41,-23 -55,-30 -14,-7 -27,-15 -30,-18 -3,-3 -23,-18 -45,-35 -53,-40 -146,-135 -199,-204 -37,-48 -64,-93 -127,-211 -52,-98 -99,-280 -99,-386 0,-215 112,-387 285,-436 52,-15 264,-15 337,-1 72,15 260,73 272,84 6,5 16,9 24,9 26,0 323,151 425,217 23,15 49,32 59,38 9,5 56,34 105,64 48,30 90,58 93,61 3,4 37,29 75,55 39,27 84,58 100,69 17,12 64,48 105,81 260,207 490,428 624,600 22,27 42,52 45,55 8,6 76,104 123,178 21,31 53,86 71,122 19,36 45,85 58,110 13,25 41,90 63,145 21,55 42,109 46,120 28,71 71,254 90,385 21,148 5,391 -36,525 -17,55 -21,65 -58,145 -80,172 -208,328 -355,430 -20,14 -45,33 -56,44 -36,32 -219,114 -326,145 -57,17 -142,35 -189,42 -108,14 -367,21 -400,9 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 7779,2795 c -3,-2 -49,-11 -104,-20 -55,-8 -145,-23 -200,-33 l -100,-17 v -920 c 0,-999 -2,-957 57,-1082 20,-43 48,-80 91,-119 106,-97 205,-127 416,-128 180,0 173,-7 169,159 l -3,120 -77,7 c -137,12 -203,67 -218,181 -4,34 -7,462 -6,950 1,845 -1,926 -25,902 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 5010,2775 c -222,-33 -296,-47 -305,-58 -7,-8 -8,-327 -5,-937 5,-852 7,-929 23,-970 38,-97 58,-131 109,-182 105,-105 239,-148 459,-148 122,0 139,2 147,18 10,19 15,193 7,233 -6,25 -10,26 -85,32 -95,6 -151,38 -190,107 l -25,45 -3,518 c -2,386 0,522 9,533 9,11 43,14 150,14 165,0 151,-16 147,175 l -3,130 -140,5 c -77,3 -146,9 -152,13 -10,6 -13,67 -13,248 v 239 l -22,-1 c -13,-1 -61,-7 -108,-14 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 1545,2324 c -75,-7 -255,-50 -310,-74 -11,-5 -31,-12 -45,-16 -44,-12 -190,-85 -190,-95 0,-5 9,-28 19,-52 66,-145 91,-197 96,-197 3,0 13,4 23,9 51,26 113,51 162,66 30,9 66,21 80,26 56,20 205,30 274,19 136,-22 186,-85 194,-246 4,-89 4,-91 -19,-97 -13,-4 -105,-7 -204,-7 -238,0 -311,-14 -465,-89 -132,-64 -230,-185 -277,-341 -24,-83 -21,-238 6,-320 90,-272 304,-431 602,-447 271,-15 550,66 729,210 l 65,53 3,529 c 3,613 2,634 -72,784 -33,68 -144,176 -213,206 -32,15 -67,30 -78,35 -75,33 -265,55 -380,44 z m 295,-964 c 6,-8 10,-127 10,-271 0,-284 4,-266 -70,-305 -28,-15 -59,-18 -156,-19 h -121 l -50,34 c -27,18 -59,48 -70,65 -74,108 -69,301 9,396 23,29 111,90 127,90 10,0 21,4 27,9 14,15 60,19 177,17 84,-1 110,-4 117,-16 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 4040,2300 c -199,-47 -358,-132 -518,-278 l -42,-38 v -730 c 0,-401 0,-737 0,-747 0,-16 15,-17 218,-15 l 217,3 3,697 2,696 38,30 c 45,36 67,47 125,67 69,23 177,34 258,25 40,-4 78,-6 84,-3 7,2 25,36 41,76 15,40 39,92 51,116 33,63 30,79 -14,89 -21,5 -59,14 -86,20 -71,18 -288,13 -377,-8 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 6215,2298 c -33,-5 -64,-14 -69,-19 -6,-5 -16,-9 -24,-9 -8,0 -44,-14 -79,-32 -77,-38 -195,-147 -245,-228 -44,-71 -95,-177 -103,-215 -4,-16 -10,-39 -15,-50 -4,-11 -16,-54 -26,-95 -27,-108 -27,-454 -1,-555 24,-93 78,-235 88,-235 5,0 9,-5 9,-11 0,-38 119,-189 203,-257 37,-30 120,-73 182,-94 67,-23 215,-48 281,-48 142,0 398,61 483,115 20,12 47,26 61,30 30,9 96,50 104,64 9,14 -103,241 -118,241 -7,0 -25,-9 -39,-20 -14,-11 -31,-20 -39,-20 -7,0 -22,-6 -33,-14 -11,-7 -63,-28 -115,-46 -89,-31 -104,-33 -235,-34 -124,0 -145,2 -185,21 -140,67 -220,236 -220,464 0,49 1,90 3,91 1,2 223,5 492,8 l 490,5 -3,100 c -6,196 -58,460 -103,520 -4,6 -18,31 -31,56 -54,107 -168,199 -303,244 -99,34 -280,44 -410,23 z m 215,-318 c 42,-11 130,-82 130,-104 0,-6 7,-24 15,-39 23,-45 41,-193 25,-212 -10,-13 -49,-15 -251,-15 h -239 l -6,25 c -13,51 22,188 62,241 44,59 83,89 141,106 32,9 63,15 70,13 6,-2 30,-9 53,-15 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 2770,3002 c -76,-39 -99,-58 -132,-107 -32,-49 -33,-53 -33,-155 v -106 l 38,-52 c 45,-61 75,-83 141,-106 89,-29 166,-18 255,38 107,68 144,242 79,370 -23,45 -43,66 -103,104 -54,35 -191,43 -245,14 z" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m 3015,2280 c -16,-5 -61,-14 -100,-19 -38,-5 -108,-15 -155,-22 -47,-6 -88,-15 -93,-18 -9,-8 -10,-1707 -2,-1722 4,-5 93,-9 210,-9 204,0 205,0 210,23 3,12 4,416 3,897 -3,867 -3,875 -23,877 -11,1 -33,-2 -50,-7 z" })
    ] })
  ] });
}
function MtnMomoLogo({ className, style, title = "MTN MoMo" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 200 200", className, style, role: "img", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { width: "200", height: "200", fill: "#FFFFFF" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "9.75", y: "9.73", width: "180.52", height: "180.52", fill: "#FFCB05" }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { fill: "#00678F", d: "M184.62,99.47c0,19.27-37.88,34.89-84.6,34.89c-46.73,0-84.61-15.62-84.61-34.89s37.88-34.88,84.61-34.88C146.74,64.59,184.62,80.2,184.62,99.47" }),
    /* @__PURE__ */ jsxRuntime.jsx("polygon", { fill: "#FFFFFF", points: "45.81,116.69 54.56,81.8 68.54,81.8 68.54,102.12 77.73,81.8 92.16,81.8 83.42,116.69 74.23,116.69 79.47,94.17 68.54,116.69 61.12,116.69 61.12,94.17 55.42,116.69" }),
    /* @__PURE__ */ jsxRuntime.jsx("polygon", { fill: "#ED1D24", points: "94.99,117.13 96.3,112.27 106.36,112.27 105.04,117.13" }),
    /* @__PURE__ */ jsxRuntime.jsx("polygon", { fill: "#FFFFFF", points: "117.5,116.69 126.24,81.8 136.3,81.8 140.68,100.36 145.48,81.8 154.66,81.8 145.92,116.69 136.3,116.69 131.49,97.7 126.68,116.69" }),
    /* @__PURE__ */ jsxRuntime.jsx("polygon", { fill: "#FFCB05", points: "94.99,81.8 92.8,90.64 101.99,90.64 97.04,109.81 107.09,109.81 112.05,90.64 121.23,90.64 123.41,81.8" })
  ] });
}
function MpesaLogo({ className, style, title = "M-Pesa" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 512 273", className, style, role: "img", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { fill: "#39b54a", stroke: "#39b54a", strokeWidth: "2", d: "m361 184c-6.68-1.88-14.8-5.54-19.9-8.94-1.52-1.02-1.180-2.66 1.73-8.42l3.62-7.15 9.09 4.74c15.9 8.33 29 7.71 29-1.4 0-4.39-3.64-6.710-16.4-10.4-17.5-5.12-25.4-13.2-24.1-24.4 1.71-14 12.7-21.4 31.2-21.3 10.9 0.114 26.2 4.19 28.2 7.54 0.754 1.220-4.68 15.5-5.89 15.5-0.323 0-2.95-1.18-5.82-2.62-13.7-6.88-27.1-6.75-27.1 0.259 0 4.67 3.4 7.15 14.8 10.8 14.8 4.79 20 8.11 23.4 15.1 3.36 6.94 2.86 14-1.48 21.2-5.65 9.29-25.2 13.9-40.6 9.62zm-351-38.1v-38.8h21.2l11.3 22.6c6.22 12.4 11.6 22.6 12 22.6s5.77-10.2 12-22.6l11.3-22.6h21.2v77.6h-16.9v-24c0-13.2-0.486-24-1.08-24-0.595 0-5.3 8.88-10.5 19.7l-9.38 19.7h-13.1l-20.3-41.6-0.77 50.1h-16.9zm188-0.203v-38.9l21.7 0.73c18.6 0.626 22.7 1.18 28.2 3.85 9.45 4.57 12.7 9.93 13.3 21.9 0.942 19.9-8.5 28.6-32.1 30l-12.7 0.725v20.7h-18.3zm41.7-0.948c3.02-2.59 3.79-4.5 3.79-9.29 0-9.26-3.54-11.9-16.6-12.6l-10.6-0.533v25.7h9.79c8.21 0 10.4-0.53 13.6-3.27zm31.6 1.15v-38.8h59.2v15.5h-40.9v15.5h38.1v15.5h-38.1v15.5h42.3v15.5h-60.6zm142 30.7c1.93-4.5 9.38-21.9 16.5-38.5l13-30.3 19.7-0.805 15.1 36.4c8.32 20 15.5 37.5 16.1 38.9 0.83 2.31 0.0141 2.5-9.31 2.12l-10.2-0.417-4.68-12.7h-34.8l-4.95 12.7-20 0.828zm49.6-21.9c-6.36-17.3-10.1-26.4-10.8-26.4-0.478 7e-3 -3.09 5.84-5.81 13-2.71 7.12-5.15 13.5-5.4 14.1-0.258 0.625 4.72 1.14 11.1 1.14 8.64 0 11.4-0.443 10.9-1.76z" }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { fill: "#d8e3d2", fillRule: "evenodd", d: "m172 80.6v9.36c-15.2 0.0524-30.2 0.0158-45.3 0.0158-12.9 0-14.4 6.09-14.4 15.7v131c0 7.81 6.44 14.1 14.4 14.1h43.1c7.99 0 14.4-6.29 14.4-14.1v-157c0-1.97-1.59-5.95-5.39-5.77-4.27 0.237-6.78 3.37-6.91 5.770zm-37.1 27.1h27.6c11.6 0 13.2 7.25 13.2 15.1v46.7c0 5.8-5.03 14.9-13.2 14.9h-27.6c-9.97 0-15.2-8.6-15.2-14.9v-46.7c0-7.81 4.13-15.1 15.2-15.1z" }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { fill: "#9d4c44", fillRule: "evenodd", d: "m104 155c9.07-0.942 17.2-5.6 26.4-17.6 10.4 15.8 24.7 15.2 39.2 16.8-15.6 0.163-13.6 5.52-34.8 4.03-6.77-0.473-17.9-0.936-30.7-3.19z" }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { fill: "#ed1c24", fillRule: "evenodd", d: "m161 122 33.8 16.4c-24.1 26.9-58.5 25.1-90.2 16.8 17.5-0.0728 33 6.4 56.3-33.1z" })
  ] });
}
var PAYSTACK_MARK = "M22.32 2.663H1.306C.594 2.663 0 3.263 0 3.985v2.37c0 .74.594 1.324 1.307 1.324h21.012c.73 0 1.307-.602 1.324-1.323V4.002c0-.738-.594-1.34-1.323-1.34zm0 13.192H1.306a1.3 1.3 0 00-.924.388 1.33 1.33 0 00-.383.935v2.37c0 .74.594 1.323 1.307 1.323h21.012c.73 0 1.307-.584 1.324-1.322v-2.371c0-.739-.594-1.323-1.323-1.323zm-9.183 6.58H1.307c-.347 0-.68.139-.924.387a1.33 1.33 0 00-.383.935v2.37c0 .74.594 1.323 1.307 1.323H13.12c.73 0 1.307-.6 1.307-1.322v-2.371a1.29 1.29 0 00-1.29-1.323zM23.643 9.258H1.307c-.347 0-.68.14-.924.387a1.33 1.33 0 00-.383.936v2.37c0 .739.594 1.323 1.307 1.323h22.32c.73 0 1.306-.601 1.306-1.323v-2.37a1.301 1.301 0 00-1.29-1.323z";
var PAYSTACK_WORDMARK = "M48.101 8.005a6.927 6.927 0 00-2.274-1.563 7.041 7.041 0 00-2.716-.55 5.767 5.767 0 00-2.63.567c-.55.263-1.046.63-1.46 1.082V7.13a.876.876 0 00-.22-.567.721.721 0 00-.56-.258h-2.937a.697.697 0 00-.56.258.796.796 0 00-.221.567v19.566c0 .206.085.412.22.566a.776.776 0 00.56.224h2.971c.204 0 .39-.086.543-.224a.7.7 0 00.238-.566v-6.683c.424.464.967.808 1.561 1.014.781.292 1.596.43 2.427.43.95 0 1.884-.173 2.75-.55a6.859 6.859 0 002.308-1.58 7.45 7.45 0 001.562-2.457 8.34 8.34 0 00.577-3.213 8.761 8.761 0 00-.577-3.229A7.775 7.775 0 0048.1 8.005zm-2.681 7.077a3.33 3.33 0 01-.696 1.117 3.177 3.177 0 01-2.36 1.013c-.458 0-.899-.086-1.306-.275a3.324 3.324 0 01-1.07-.738 3.673 3.673 0 01-.713-1.117 3.837 3.837 0 010-2.748c.153-.412.408-.79.713-1.1a3.576 3.576 0 011.07-.755 2.888 2.888 0 011.306-.275c.459 0 .9.086 1.324.274.39.19.747.43 1.053.74.305.326.526.686.696 1.099a3.976 3.976 0 01-.017 2.765zm20.808-8.778h-2.953a.728.728 0 00-.543.24.823.823 0 00-.237.585v.36a4.143 4.143 0 00-1.341-1.03 5.652 5.652 0 00-2.58-.567 7.222 7.222 0 00-5.075 2.096 7.733 7.733 0 00-1.63 2.456 8.036 8.036 0 00-.61 3.23 8.15 8.15 0 00.61 3.23 7.880 7.880 0 001.613 2.456 6.959 6.959 0 005.058 2.112c.9.018 1.782-.171 2.597-.567.509-.257.984-.6 1.358-1.03v.395c0 .206.084.412.237.567.153.137.34.223.543.223h2.953a.855.855 0 00.56-.223.768.768 0 00.221-.567V7.129a.796.796 0 00-.22-.567.697.697 0 00-.56-.258zm-3.988 8.761a3.33 3.33 0 01-.696 1.117 3.83 3.83 0 01-1.052.755c-.832.378-1.8.378-2.631 0a3.575 3.575 0 01-1.07-.755 3.326 3.326 0 01-.695-1.117 3.976 3.976 0 010-2.731c.152-.412.39-.773.696-1.1.305-.309.661-.566 1.069-.755a3.194 3.194 0 012.630 0c.391.189.748.429 1.053.738.289.327.526.687.696 1.1.34.893.34 1.872 0 2.748zm33.437-1.77a4.794 4.794 0 00-1.443-.875 10.054 10.054 0 00-1.731-.516l-2.258-.446c-.577-.103-.984-.258-1.205-.447a.712.712 0 01-.305-.567c0-.24.136-.446.424-.618.39-.206.815-.31 1.256-.275.577 0 1.154.12 1.68.343.51.224 1.019.482 1.477.79.662.413 1.222.344 1.612-.12l1.087-1.236c.203-.207.322-.481.34-.773a1.06 1.06 0 00-.408-.773c-.459-.395-1.188-.825-2.156-1.237-.967-.412-2.190-.636-3.632-.636a8.343 8.343 0 00-2.597.378 6.273 6.273 0 00-1.986 1.03 4.552 4.552 0 00-1.273 1.564 4.417 4.417 0 00-.441 1.907c0 1.22.373 2.216 1.103 2.954.73.739 1.698 1.22 2.903 1.46l2.342.516c.51.086 1.018.24 1.494.464.254.103.424.36.424.652 0 .258-.136.498-.424.705-.289.206-.764.343-1.375.343a4.051 4.051 0 01-1.85-.412 6.792 6.792 0 01-1.51-.996 2.037 2.037 0 00-.68-.378c-.271-.086-.594 0-.95.292l-1.29.979a1.147 1.147 0 00-.458 1.134c.067.43.424.858 1.086 1.357a9.543 9.543 0 005.516 1.632 8.993 8.993 0 002.699-.378 6.830 6.830 0 002.087-1.048c.56-.43 1.036-.98 1.358-1.615a4.543 4.543 0 00.475-2.01 4.168 4.168 0 00-.373-1.82 4.638 4.638 0 00-1.018-1.323zm12.899 3.574a.857.857 0 00-.645-.43c-.271 0-.543.086-.764.24a2.43 2.43 0 01-1.205.396c-.136 0-.288-.017-.424-.052a.777.777 0 01-.39-.206 1.43 1.43 0 01-.323-.446 2.092 2.092 0 01-.136-.79v-5.36h3.836a.86.86 0 00.594-.258.77.77 0 00.255-.567V7.13a.773.773 0 00-.255-.584.833.833 0 00-.577-.24h-3.836v-3.66a.736.736 0 00-.237-.584.814.814 0 00-.544-.223h-2.987a.817.817 0 00-.577.223.838.838 0 00-.254.584v3.66h-1.698a.697.697 0 00-.56.257.876.876 0 00-.22.567v2.267c0 .206.084.413.22.567a.65.65 0 00.56.258h1.698v6.373a5.140 5.140 0 00.441 2.199 4.575 4.575 0 001.137 1.477c.475.395 1.035.67 1.612.842a6.125 6.125 0 001.851.275 7.73 7.73 0 002.427-.396 4.802 4.802 0 001.918-1.202.999.999 0 00.101-1.271l-1.018-1.65zm16.175-10.565h-2.953a.728.728 0 00-.543.24.822.822 0 00-.238.585v.36a4.13 4.13 0 00-1.341-1.03 5.670 5.670 0 00-2.596-.567 7.152 7.152 0 00-5.058 2.096 7.468 7.468 0 00-1.63 2.456 8.017 8.017 0 00-.611 3.212 8.156 8.156 0 00.611 3.23c.374.91.934 1.752 1.613 2.456a7.006 7.006 0 005.041 2.13 5.884 5.884 0 002.596-.55c.51-.257.985-.6 1.358-1.03v.378c.002.21.084.41.23.557a.783.783 0 00.551.233h2.970a.78.78 0 00.781-.773V7.13a.795.795 0 00-.221-.567.696.696 0 00-.56-.258zm-3.988 8.761a3.34 3.34 0 01-.696 1.117 3.83 3.83 0 01-1.053.755 2.907 2.907 0 01-1.323.275c-.459 0-.9-.103-1.307-.275a3.576 3.576 0 01-1.070-.755 3.34 3.34 0 01-.696-1.117 3.982 3.982 0 010-2.731 3.27 3.27 0 01.696-1.1c.306-.309.662-.566 1.070-.755a3.077 3.077 0 011.307-.275c.458 0 .899.086 1.323.274.391.19.747.43 1.053.74.305.326.543.686.696 1.099a3.67 3.67 0 010 2.748zm20.198 1.615l-1.698-1.306c-.322-.257-.628-.326-.899-.223a1.82 1.82 0 00-.628.447 6.03 6.03 0 01-1.29 1.168c-.509.292-1.07.43-1.647.395a3.165 3.165 0 01-1.855-.575 3.224 3.224 0 01-1.183-1.555 4.046 4.046 0 01-.237-1.34c0-.464.067-.928.237-1.374.153-.413.374-.79.679-1.1.306-.309.662-.567 1.052-.739a3.175 3.175 0 011.324-.291 3.06 3.06 0 011.647.412 5.610 5.610 0 011.290 1.168c.169.189.373.343.611.447.271.103.577.034.882-.224l1.698-1.288c.203-.138.373-.344.441-.584a.923.923 0 00-.068-.79 7.35 7.35 0 00-2.614-2.457c-1.12-.635-2.461-.962-3.955-.962a8.163 8.163 0 00-3.072.601 7.650 7.650 0 00-2.495 1.65 7.357 7.357 0 00-1.663 2.473 8.154 8.154 0 000 6.133c.39.927.95 1.769 1.663 2.456a7.876 7.876 0 005.567 2.25c1.494 0 2.835-.326 3.955-.962a7.307 7.307 0 002.631-2.473.886.886 0 00.068-.773 1.167 1.167 0 00-.441-.584zm15.716 3.057l-4.667-6.854 3.989-5.273a.978.978 0 00.169-.86c-.068-.205-.254-.429-.746-.429h-3.157a1.39 1.39 0 00-.527.12 1.058 1.058 0 00-.458.447l-3.191 4.467h-.764V.79a.794.794 0 00-.22-.567.78.78 0 00-.56-.223h-2.954a.856.856 0 00-.56.223.72.72 0 00-.237.567v19.48c0 .223.084.43.237.567a.778.778 0 00.56.223h2.954a.856.856 0 00.56-.223.794.794 0 00.22-.567v-5.153h.849l3.479 5.342c.204.378.595.618 1.019.618h3.310c.509 0 .712-.24.797-.446a.933.933 0 00-.102-.894zM83.015 6.304h-3.310a.852.852 0 00-.662.258 1.178 1.178 0 00-.305.55l-2.445 9.104H75.7l-2.613-9.104a1.54 1.54 0 00-.255-.533.756.756 0 00-.594-.275h-3.429c-.44 0-.712.138-.831.43-.085.257-.085.55 0 .807l4.192 12.798c.068.189.17.378.323.515.17.155.39.24.627.223h1.766l-.153.413-.39 1.185c-.12.36-.34.687-.645.927a1.58 1.58 0 01-.985.327c-.305 0-.61-.069-.882-.19a3.618 3.618 0 01-.781-.463 1.29 1.29 0 00-.747-.24h-.034a.908.908 0 00-.747.463l-1.052 1.546c-.424.67-.187 1.1.085 1.34a5.36 5.36 0 001.952 1.151 7.679 7.679 0 002.495.412c1.51 0 2.783-.412 3.75-1.236a7.067 7.067 0 002.122-3.333l4.855-15.838c.102-.275.119-.567.017-.842-.085-.189-.272-.395-.73-.395z";
function PaystackLogo({ className, style, title = "Paystack", wordmark = false }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: wordmark ? "0 0 157 28" : "0 0 25 28", className, style, role: "img", "aria-label": title, fill: "none", children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsx("path", { d: PAYSTACK_MARK, fill: "#00C3F7" }),
    wordmark && /* @__PURE__ */ jsxRuntime.jsx("path", { d: PAYSTACK_WORDMARK, fill: "#011B33" })
  ] });
}
function CashMark({ className, style, title = "Cash" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 32 32", className, style, role: "img", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "16", cy: "16", r: "16", fill: "#059669" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "6.5", y: "10.5", width: "19", height: "11", rx: "2", fill: "#fff" }),
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "16", cy: "16", r: "2.9", fill: "#059669" }),
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "9.6", cy: "16", r: "1", fill: "#059669" }),
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "22.4", cy: "16", r: "1", fill: "#059669" })
  ] });
}
function CardMark({ className, style, title = "Card" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 32 32", className, style, role: "img", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "16", cy: "16", r: "16", fill: "#2563EB" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "6.5", y: "9.5", width: "19", height: "13", rx: "2", fill: "#fff" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "6.5", y: "12.2", width: "19", height: "2.6", fill: "#1E3A8A" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "9", y: "17.6", width: "6", height: "2", rx: "1", fill: "#93C5FD" })
  ] });
}
function SplitPayMark({ className, style, title = "Multiple Pay" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("svg", { viewBox: "0 0 32 32", className, style, role: "img", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("title", { children: title }),
    /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "16", cy: "16", r: "16", fill: "#7C3AED" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "7", y: "9", width: "8", height: "14", rx: "1.6", fill: "#fff" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "17", y: "9", width: "8", height: "14", rx: "1.6", fill: "#fff" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "9", y: "12", width: "4", height: "1.6", rx: ".8", fill: "#C4B5FD" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "9", y: "15.2", width: "4", height: "1.6", rx: ".8", fill: "#C4B5FD" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "19", y: "12", width: "4", height: "1.6", rx: ".8", fill: "#C4B5FD" }),
    /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "19", y: "15.2", width: "4", height: "1.6", rx: ".8", fill: "#C4B5FD" })
  ] });
}
var PAYHERO_MARK_PNG = "data:image/png;base64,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";
function PayHeroLogo({ className, style, title = "PayHero" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    /* @__PURE__ */ jsxRuntime.jsx("img", { src: PAYHERO_MARK_PNG, alt: title, className, style: { objectFit: "contain", ...style }, draggable: false })
  );
}
function CurrencyChangeConfirmModal({
  open,
  fromCurrency,
  toCurrency,
  rate,
  rateSource,
  exampleAmounts = [],
  onConfirm,
  onCancel,
  loading = false,
  error
}) {
  const [confirming, setConfirming] = react.useState(false);
  if (!open || typeof document === "undefined") return null;
  const busy = loading || confirming;
  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await onConfirm();
    } finally {
      setConfirming(false);
    }
  };
  return reactDom.createPortal(
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", onClick: () => !busy && onCancel(), children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: "w-full max-w-md", onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-neutral-800", children: /* @__PURE__ */ jsxRuntime.jsx("h3", { className: "text-base font-bold text-gray-900 dark:text-gray-100", children: "Confirm currency change" }) }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "p-5 space-y-4", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-center gap-3 rounded-lg bg-gray-50 dark:bg-neutral-800 px-4 py-3", children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm font-bold text-gray-700 dark:text-gray-300", children: fromCurrency }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-gray-400", "aria-hidden": true, children: "\u2192" }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm font-bold text-gray-900 dark:text-gray-100", children: toCurrency })
        ] }),
        rate != null ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "text-sm text-gray-700 dark:text-gray-300 text-center", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("p", { children: [
            "Current rate: ",
            /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "font-mono font-semibold", children: [
              "1 ",
              fromCurrency,
              " = ",
              rate.toLocaleString(void 0, { maximumFractionDigits: 6 }),
              " ",
              toCurrency
            ] })
          ] }),
          rateSource && /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-xs text-gray-500 dark:text-gray-500 mt-0.5", children: rateSource })
        ] }) : /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-amber-600 dark:text-amber-400 text-center", children: error || "No exchange rate is available for this pair yet \u2014 you can still switch, but nothing will be converted." }),
        exampleAmounts.length > 0 && rate != null && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "rounded-lg border border-gray-200 dark:border-neutral-800 divide-y divide-gray-100 dark:divide-neutral-800 overflow-hidden", children: exampleAmounts.map((row) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-between px-3 py-2 text-xs", children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-gray-500 dark:text-gray-400", children: row.label }),
          /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "font-mono", children: [
            formatCurrency(row.originalAmount, fromCurrency),
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-gray-400 mx-1", children: "\u2192" }),
            formatCurrency(row.originalAmount * rate, toCurrency)
          ] })
        ] }, row.label)) }),
        /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "text-xs text-gray-500 dark:text-gray-500", children: [
          "New transactions will be recorded in ",
          toCurrency,
          " going forward. The rate and both currency values are stored on the change so it stays traceable."
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex gap-2 pt-1", children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              onClick: onCancel,
              disabled: busy,
              className: "flex-1 py-2 rounded-lg border border-gray-300 dark:border-neutral-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-800 disabled:opacity-50",
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsxs(
            "button",
            {
              onClick: handleConfirm,
              disabled: busy,
              className: "flex-1 py-2 rounded-lg bg-black dark:bg-white text-white dark:text-black text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-50 flex items-center justify-center gap-2",
              children: [
                busy && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "w-3.5 h-3.5 border-2 border-white/40 dark:border-black/40 border-t-white dark:border-t-black rounded-full animate-spin" }),
                "Confirm change"
              ]
            }
          )
        ] })
      ] })
    ] }) }) }),
    document.body
  );
}
var EMPTY_ACCOUNT_FORM = {
  account_type: "bank",
  account_name: "",
  bank_name: "",
  account_number: "",
  bank_branch: "",
  branch_code: "",
  currency: "KES",
  opening_balance: ""
};
var inputClass = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";
var labelClass = "block text-xs font-medium text-muted-foreground mb-1";
function AccountForm({
  value,
  onChange,
  currencies,
  currencyLabel,
  banks,
  banksLoading,
  onVerifyBank,
  verifying,
  hideTypeSelector = false,
  className
}) {
  const [verifiedName, setVerifiedName] = react.useState(null);
  const [verifyError, setVerifyError] = react.useState(null);
  const [bankCode, setBankCode] = react.useState("");
  const set = (patch) => onChange({ ...value, ...patch });
  const handleVerify = () => {
    if (!onVerifyBank) return;
    setVerifiedName(null);
    setVerifyError(null);
    onVerifyBank(value.account_number, bankCode).then((res) => {
      if (res.accountName) {
        setVerifiedName(res.accountName);
        set({ account_name: res.accountName });
      } else {
        setVerifyError(res.error || "Could not resolve the account name \u2014 enter it manually.");
      }
    }).catch((e) => {
      setVerifyError(e instanceof Error ? e.message : "Verification failed \u2014 enter the name manually.");
    });
  };
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: className ?? "space-y-4", children: [
    !hideTypeSelector && /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Account Type" }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { className: "grid grid-cols-3 gap-2 mt-1", children: ["bank", "mobile_money", "cash"].map((t) => /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          type: "button",
          onClick: () => set({ account_type: t }),
          className: `rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${value.account_type === t ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent/30"}`,
          children: t === "bank" ? "Bank Account" : t === "mobile_money" ? "Mobile Money" : "Cash Drawer"
        },
        t
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Currency" }),
        /* @__PURE__ */ jsxRuntime.jsx("select", { value: value.currency, onChange: (e) => set({ currency: e.target.value }), className: inputClass, children: currencies.map((c) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: c, children: currencyLabel ? currencyLabel(c) : c }, c)) })
      ] }),
      value.account_type === "bank" && /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsxs("label", { className: labelClass, children: [
          "Bank ",
          banksLoading && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "ml-1 text-[10px]", children: "(loading\u2026)" })
        ] }),
        banks && banks.length > 0 ? /* @__PURE__ */ jsxRuntime.jsxs(
          "select",
          {
            value: bankCode,
            onChange: (e) => {
              const selected = banks.find((b) => b.code === e.target.value);
              setBankCode(e.target.value);
              set({ bank_name: selected?.name ?? value.bank_name });
              setVerifiedName(null);
              setVerifyError(null);
            },
            className: inputClass,
            disabled: banksLoading,
            children: [
              /* @__PURE__ */ jsxRuntime.jsx("option", { value: "", children: value.bank_name ? `${value.bank_name} (change\u2026)` : "-- Select bank --" }),
              banks.map((b) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: b.code, children: b.name }, b.code))
            ]
          }
        ) : /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            value: value.bank_name,
            onChange: (e) => set({ bank_name: e.target.value }),
            className: inputClass,
            placeholder: "e.g. KCB Bank Kenya"
          }
        )
      ] })
    ] }),
    value.account_type === "bank" && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Account Number" }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              value: value.account_number,
              onChange: (e) => {
                set({ account_number: e.target.value });
                setVerifiedName(null);
                setVerifyError(null);
              },
              className: inputClass,
              placeholder: "e.g. 0123456789"
            }
          ),
          onVerifyBank && /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              disabled: !bankCode || !value.account_number || verifying,
              onClick: handleVerify,
              className: "shrink-0 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-accent/30 disabled:opacity-50",
              title: !bankCode ? "Select a bank first" : "Verify account number",
              children: verifying ? "\u2026" : "Verify"
            }
          )
        ] }),
        verifiedName && /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "mt-1 text-[11px] text-green-600", children: [
          "Verified: ",
          verifiedName
        ] }),
        verifyError && /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-1 text-[11px] text-amber-600", children: verifyError })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Account Name" }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            value: value.account_name,
            onChange: (e) => set({ account_name: e.target.value }),
            className: inputClass,
            placeholder: "Auto-filled on verify, or enter manually"
          }
        )
      ] })
    ] }),
    value.account_type === "bank" && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Bank Branch (optional)" }),
        /* @__PURE__ */ jsxRuntime.jsx("input", { value: value.bank_branch, onChange: (e) => set({ bank_branch: e.target.value }), className: inputClass, placeholder: "e.g. Westlands" })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "SWIFT / Branch Code (optional)" }),
        /* @__PURE__ */ jsxRuntime.jsx("input", { value: value.branch_code, onChange: (e) => set({ branch_code: e.target.value }), className: inputClass, placeholder: "e.g. EQBLKENA" })
      ] })
    ] }),
    value.account_type === "mobile_money" && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Account Name" }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            value: value.account_name,
            onChange: (e) => set({ account_name: e.target.value }),
            className: inputClass,
            placeholder: "e.g. M-Pesa Till \u2014 Westlands Branch"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Till / Paybill Number" }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            value: value.account_number,
            onChange: (e) => set({ account_number: e.target.value }),
            className: inputClass,
            placeholder: "e.g. 174379"
          }
        )
      ] })
    ] }),
    value.account_type === "cash" && /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Account Name" }),
      /* @__PURE__ */ jsxRuntime.jsx(
        "input",
        {
          value: value.account_name,
          onChange: (e) => set({ account_name: e.target.value }),
          className: inputClass,
          placeholder: "e.g. Petty Cash \u2014 Head Office"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelClass, children: "Opening Balance (optional)" }),
      /* @__PURE__ */ jsxRuntime.jsx(
        "input",
        {
          type: "number",
          min: "0",
          step: "0.01",
          value: value.opening_balance,
          onChange: (e) => set({ opening_balance: e.target.value }),
          className: inputClass,
          placeholder: "0.00"
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: "mt-1 text-[11px] text-muted-foreground", children: "Posted as a real journal entry against Opening Balance Equity." })
    ] })
  ] });
}
function isAccountFormValid(value) {
  if (!value.account_name.trim()) return false;
  if (value.account_type === "bank") return !!value.bank_name.trim() && !!value.account_number.trim();
  if (value.account_type === "mobile_money") return !!value.account_number.trim();
  return true;
}
function TrackingIframeModal({
  open,
  onOpenChange,
  trackingCode,
  logisticsUiUrl = "https://logistics.codevertexafrica.com",
  title = "Track Order"
}) {
  const [loadState, setLoadState] = react.useState("loading");
  const iframeRef = react.useRef(null);
  const iframeSrc = `${logisticsUiUrl}/track/${encodeURIComponent(trackingCode)}?embed=true`;
  const handleMessage = react.useCallback((event) => {
    if (!logisticsUiUrl || !event.origin.includes(new URL(logisticsUiUrl).hostname)) return;
    const data = event.data;
    if (!data || typeof data.type !== "string") return;
    if (data.type === "tracking:resize" || data.type === "logistics:resize") {
      if (iframeRef.current && data.height) {
        iframeRef.current.style.height = `${data.height}px`;
      }
    }
  }, [logisticsUiUrl]);
  react.useEffect(() => {
    if (open) {
      window.addEventListener("message", handleMessage);
      setLoadState("loading");
    }
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [open, handleMessage]);
  const handleIframeLoad = react.useCallback(() => {
    setLoadState("ready");
  }, []);
  if (!open) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center", children: [
    /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        className: "absolute inset-0 bg-black/50",
        onClick: () => onOpenChange(false)
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center justify-between px-6 py-4 border-b", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "text-lg font-semibold", children: title }),
          /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "text-sm text-gray-500", children: [
            "Tracking: ",
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "font-mono", children: trackingCode })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            onClick: () => onOpenChange(false),
            className: "p-2 rounded-full hover:bg-gray-100 transition-colors",
            "aria-label": "Close",
            children: /* @__PURE__ */ jsxRuntime.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18" }),
              /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 6 12 12" })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex-1 min-h-0 relative", children: [
        loadState === "loading" && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-white z-10", children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntime.jsx("div", { className: "w-8 h-8 border-2 border-gray-300 border-t-black rounded-full animate-spin" }),
          /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-gray-500", children: "Loading tracking info..." })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "iframe",
          {
            ref: iframeRef,
            src: iframeSrc,
            className: "w-full border-0",
            style: { height: "500px" },
            title: "Order Tracking",
            onLoad: handleIframeLoad
          }
        )
      ] })
    ] })
  ] });
}
var S = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1e3,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  backdrop: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" },
  modal: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    height: "90vh",
    margin: "0 16px",
    background: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: "12px 20px",
    borderBottom: "1px solid #e5e7eb"
  },
  title: { margin: 0, fontSize: 15, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  subtitle: { margin: 0, fontSize: 12, color: "#6b7280", fontFamily: "ui-monospace, monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  body: { position: "relative", flex: 1, minHeight: 0, background: "#f3f4f6" },
  iframe: { width: "100%", height: "100%", border: 0 },
  center: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12, color: "#6b7280" },
  // flexWrap: on a phone the four buttons do not fit one row, and flex-end would push Close off the left edge.
  footer: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 8, padding: "12px 20px", borderTop: "1px solid #e5e7eb" },
  iconBtn: { display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 8, borderRadius: 9999, border: 0, background: "transparent", color: "#6b7280", cursor: "pointer" },
  btn: { display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", color: "#374151", fontSize: 14, fontWeight: 500, cursor: "pointer" },
  btnPrimary: { display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 8, border: 0, background: "#111827", color: "#fff", fontSize: 14, fontWeight: 500, cursor: "pointer" }
};
var Spinner = () => /* @__PURE__ */ jsxRuntime.jsx(
  "svg",
  {
    className: "bx-pdfp-spin",
    width: "32",
    height: "32",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M21 12a9 9 0 1 1-6.219-8.56" })
  }
);
var IconDownload = () => /* @__PURE__ */ jsxRuntime.jsxs(
  "svg",
  {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    children: [
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
      /* @__PURE__ */ jsxRuntime.jsx("polyline", { points: "7 10 12 15 17 10" }),
      /* @__PURE__ */ jsxRuntime.jsx("line", { x1: "12", x2: "12", y1: "15", y2: "3" })
    ]
  }
);
var IconPrinter = () => /* @__PURE__ */ jsxRuntime.jsxs(
  "svg",
  {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    children: [
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M6 9V2h12v7" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M6 18H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2" }),
      /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "6", y: "14", width: "12", height: "8" })
    ]
  }
);
var IconExternal = () => /* @__PURE__ */ jsxRuntime.jsxs(
  "svg",
  {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    children: [
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M15 3h6v6" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M10 14 21 3" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" })
    ]
  }
);
var IconClose = () => /* @__PURE__ */ jsxRuntime.jsxs(
  "svg",
  {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    children: [
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 6 12 12" })
    ]
  }
);
function PdfPreview({
  open,
  onOpenChange,
  blob,
  fileName,
  title = "Document Preview",
  isLoading,
  orientation = "portrait"
}) {
  const [previewUrl, setPreviewUrl] = react.useState(null);
  react.useEffect(() => {
    if (blob && blob.type === "application/pdf") {
      const url = window.URL.createObjectURL(blob);
      setPreviewUrl(url);
      return () => {
        window.URL.revokeObjectURL(url);
        setPreviewUrl(null);
      };
    }
    setPreviewUrl(null);
    return void 0;
  }, [blob]);
  if (!open) return null;
  const handleDownload = () => {
    if (!blob) return;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };
  const handlePrint = () => {
    if (!previewUrl) return;
    const w = window.open(previewUrl, "_blank");
    w?.addEventListener("load", () => w.print());
  };
  const handleOpenTab = () => {
    if (previewUrl) window.open(previewUrl, "_blank");
  };
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S.overlay, role: "dialog", "aria-modal": "true", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("style", { children: "@keyframes bx-pdfp-rotate{to{transform:rotate(360deg)}}.bx-pdfp-spin{animation:bx-pdfp-rotate 0.8s linear infinite}" }),
    /* @__PURE__ */ jsxRuntime.jsx("div", { style: S.backdrop, onClick: () => onOpenChange(false) }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { style: { ...S.modal, maxWidth: orientation === "landscape" ? "95vw" : "90vw" }, children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S.header, children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ jsxRuntime.jsx("h2", { style: S.title, children: title }),
          /* @__PURE__ */ jsxRuntime.jsx("p", { style: S.subtitle, children: fileName })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx("button", { onClick: () => onOpenChange(false), style: S.iconBtn, "aria-label": "Close", children: /* @__PURE__ */ jsxRuntime.jsx(IconClose, {}) })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { style: S.body, children: isLoading ? /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S.center, children: [
        /* @__PURE__ */ jsxRuntime.jsx(Spinner, {}),
        /* @__PURE__ */ jsxRuntime.jsx("p", { style: { margin: 0, fontSize: 14 }, children: "Generating document\u2026" })
      ] }) : previewUrl ? /* @__PURE__ */ jsxRuntime.jsx("iframe", { src: previewUrl, title, style: S.iframe }) : blob ? /* @__PURE__ */ jsxRuntime.jsxs("div", { style: { ...S.center, textAlign: "center" }, children: [
        /* @__PURE__ */ jsxRuntime.jsx("p", { style: { margin: 0, fontSize: 14 }, children: "Preview is not available for this file." }),
        /* @__PURE__ */ jsxRuntime.jsxs("button", { onClick: handleDownload, style: S.btnPrimary, children: [
          /* @__PURE__ */ jsxRuntime.jsx(IconDownload, {}),
          " Download ",
          fileName
        ] })
      ] }) : null }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S.footer, children: [
        /* @__PURE__ */ jsxRuntime.jsx("button", { onClick: () => onOpenChange(false), style: S.btn, children: "Close" }),
        previewUrl && /* @__PURE__ */ jsxRuntime.jsxs("button", { onClick: handleOpenTab, style: S.btn, children: [
          /* @__PURE__ */ jsxRuntime.jsx(IconExternal, {}),
          " Open in tab"
        ] }),
        previewUrl && /* @__PURE__ */ jsxRuntime.jsxs("button", { onClick: handlePrint, style: S.btn, children: [
          /* @__PURE__ */ jsxRuntime.jsx(IconPrinter, {}),
          " Print"
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            onClick: handleDownload,
            disabled: !blob || isLoading,
            style: { ...S.btnPrimary, opacity: !blob || isLoading ? 0.5 : 1 },
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(IconDownload, {}),
              " Download"
            ]
          }
        )
      ] })
    ] })
  ] });
}

// src/components/documents/extract-error.ts
async function extractErrorMessage(err, fallback = "Something went wrong") {
  try {
    if (err == null) return fallback;
    if (typeof err === "string") return err.trim() || fallback;
    const anyErr = err;
    const response = anyErr.response;
    if (response && "data" in response) {
      const fromData = await messageFromBody(response.data);
      if (fromData) return fromData;
      if (response.statusText) return response.statusText;
    }
    if (typeof Response !== "undefined" && err instanceof Response) {
      const text = await err.clone().text();
      const fromText = messageFromString(text);
      if (fromText) return fromText;
      if (err.statusText) return err.statusText;
    }
    if (typeof anyErr.message === "string" && anyErr.message.trim()) {
      return anyErr.message.trim();
    }
  } catch {
  }
  return fallback;
}
async function messageFromBody(data) {
  if (data == null) return null;
  if (typeof Blob !== "undefined" && data instanceof Blob) {
    const text = await data.text();
    return messageFromString(text);
  }
  if (typeof data === "string") return messageFromString(data);
  if (typeof data === "object") return messageFromObject(data);
  return null;
}
function messageFromString(text) {
  const trimmed = text?.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      const fromObj = messageFromObject(parsed);
      if (fromObj) return fromObj;
    } catch {
    }
  }
  if (trimmed.startsWith("<")) return null;
  return trimmed;
}
function messageFromObject(obj) {
  if (!obj || typeof obj !== "object") return null;
  const o = obj;
  const candidate = pickString(o.message) ?? pickString(o.error) ?? pickString(o.detail) ?? pickString(o.title) ?? pickString(o.error?.message);
  return candidate ?? null;
}
function pickString(v) {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

// src/components/documents/use-document-preview.ts
var INITIAL = {
  open: false,
  blob: null,
  isLoading: false,
  title: "Document Preview",
  fileName: "document.pdf",
  orientation: "portrait"
};
function useDocumentPreview(opts) {
  const [state, setState] = react.useState(INITIAL);
  const openPreview = react.useCallback(
    async (fetchFn, o) => {
      setState({
        open: true,
        blob: null,
        isLoading: true,
        title: o.title ?? "Document Preview",
        fileName: o.fileName,
        orientation: o.orientation ?? "portrait"
      });
      try {
        const blob = await fetchFn();
        setState((s) => ({ ...s, blob, isLoading: false }));
      } catch (err) {
        const message = await extractErrorMessage(err, "Failed to load document");
        opts?.onError?.(message);
        setState((s) => ({ ...s, open: false, isLoading: false }));
      }
    },
    [opts]
  );
  const onOpenChange = react.useCallback((open) => setState((s) => ({ ...s, open })), []);
  const previewProps = {
    open: state.open,
    onOpenChange,
    blob: state.blob,
    fileName: state.fileName,
    title: state.title,
    isLoading: state.isLoading,
    orientation: state.orientation
  };
  return { openPreview, previewProps };
}
var S2 = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1e3,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  backdrop: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" },
  modal: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: "90vw",
    maxHeight: "90vh",
    margin: "0 16px",
    background: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: "12px 20px",
    borderBottom: "1px solid #e5e7eb"
  },
  title: { margin: 0, fontSize: 15, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  iconBtn: { display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 8, borderRadius: 9999, border: 0, background: "transparent", color: "#6b7280", cursor: "pointer" },
  tabs: { display: "flex", gap: 4, padding: "10px 20px 0", borderBottom: "1px solid #e5e7eb" },
  tab: {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 14px",
    borderRadius: "8px 8px 0 0",
    border: 0,
    borderBottom: "2px solid transparent",
    background: "transparent",
    color: "#6b7280",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer"
  },
  tabActive: { color: "#111827", borderBottom: "2px solid #111827" },
  body: {
    position: "relative",
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    background: "#f3f4f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24
  },
  image: { maxWidth: "100%", maxHeight: "78vh", objectFit: "contain", borderRadius: 8 },
  center: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12, color: "#6b7280" }
};
var IconClose2 = () => /* @__PURE__ */ jsxRuntime.jsxs(
  "svg",
  {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    children: [
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M18 6 6 18" }),
      /* @__PURE__ */ jsxRuntime.jsx("path", { d: "m6 6 12 12" })
    ]
  }
);
function ImagePreview({
  open,
  onOpenChange,
  src,
  alt = "Preview",
  title = "Image Preview",
  secondarySrc,
  secondaryLabel = "Back",
  primaryLabel = "Front"
}) {
  const [showSecondary, setShowSecondary] = react.useState(false);
  if (!open) return null;
  const hasSecondary = Boolean(secondarySrc);
  const activeSrc = hasSecondary && showSecondary ? secondarySrc : src;
  const activeAlt = hasSecondary ? showSecondary ? secondaryLabel : primaryLabel : alt;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S2.overlay, role: "dialog", "aria-modal": "true", "aria-label": title, children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { style: S2.backdrop, onClick: () => onOpenChange(false) }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S2.modal, children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S2.header, children: [
        /* @__PURE__ */ jsxRuntime.jsx("h2", { style: S2.title, children: title }),
        /* @__PURE__ */ jsxRuntime.jsx("button", { onClick: () => onOpenChange(false), style: S2.iconBtn, "aria-label": "Close", children: /* @__PURE__ */ jsxRuntime.jsx(IconClose2, {}) })
      ] }),
      hasSecondary && /* @__PURE__ */ jsxRuntime.jsxs("div", { style: S2.tabs, children: [
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            onClick: () => setShowSecondary(false),
            style: { ...S2.tab, ...showSecondary ? {} : S2.tabActive },
            children: primaryLabel
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            onClick: () => setShowSecondary(true),
            style: { ...S2.tab, ...showSecondary ? S2.tabActive : {} },
            children: secondaryLabel
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx("div", { style: S2.body, children: activeSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsxRuntime.jsx("img", { src: activeSrc, alt: activeAlt, style: S2.image })
      ) : /* @__PURE__ */ jsxRuntime.jsx("div", { style: S2.center, children: /* @__PURE__ */ jsxRuntime.jsx("p", { style: { margin: 0, fontSize: 14 }, children: "No image available." }) }) })
    ] })
  ] });
}
var INITIAL2 = {
  open: false,
  src: null,
  secondarySrc: null,
  title: "Image Preview",
  alt: "Preview",
  secondaryLabel: "Back",
  primaryLabel: "Front"
};
function useImagePreview() {
  const [state, setState] = react.useState(INITIAL2);
  const openPreview = react.useCallback((o) => {
    setState({
      open: true,
      src: o.src,
      secondarySrc: o.secondarySrc ?? null,
      title: o.title ?? "Image Preview",
      alt: o.alt ?? "Preview",
      secondaryLabel: o.secondaryLabel ?? "Back",
      primaryLabel: o.primaryLabel ?? "Front"
    });
  }, []);
  const onOpenChange = react.useCallback((open) => setState((s) => ({ ...s, open })), []);
  const previewProps = {
    open: state.open,
    onOpenChange,
    src: state.src,
    alt: state.alt,
    title: state.title,
    secondarySrc: state.secondarySrc,
    secondaryLabel: state.secondaryLabel,
    primaryLabel: state.primaryLabel
  };
  return { openPreview, previewProps };
}
function OfflineSyncBanner({
  isOnline,
  pendingCount = 0,
  syncing,
  availableOffline,
  disabledOffline,
  onSyncNow,
  showSyncedConfirmation = true,
  className = ""
}) {
  const isSyncing = syncing ?? (isOnline && pendingCount > 0);
  if (!isOnline) {
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        role: "status",
        className: `flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-800 px-4 py-2 text-center text-sm font-semibold text-white ${className}`,
        children: [
          /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "inline-flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx(lucideReact.WifiOff, { className: "h-4 w-4 shrink-0" }),
            "Offline mode \u2014 your work is saved and will sync when you\u2019re back online."
          ] }),
          availableOffline?.length ? /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-xs font-medium text-amber-50", children: [
            "Available: ",
            availableOffline.join(", ")
          ] }) : null,
          disabledOffline?.length ? /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-xs font-medium text-amber-50", children: [
            "Unavailable: ",
            disabledOffline.join(", ")
          ] }) : null
        ]
      }
    );
  }
  if (isSyncing) {
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        role: "status",
        className: `flex w-full items-center justify-center gap-3 bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white ${className}`,
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.RefreshCw, { className: "h-4 w-4 shrink-0 animate-spin" }),
          /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
            "Syncing offline data\u2026",
            pendingCount > 0 ? ` (${pendingCount} remaining)` : ""
          ] }),
          onSyncNow ? /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              onClick: onSyncNow,
              className: "ml-1 rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold hover:bg-white/30",
              children: "Sync now"
            }
          ) : null
        ]
      }
    );
  }
  if (showSyncedConfirmation && pendingCount === 0) return null;
  return null;
}
function SyncedConfirmation({ className = "" }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: `inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 ${className}`, children: [
    /* @__PURE__ */ jsxRuntime.jsx(lucideReact.CheckCircle2, { className: "h-4 w-4" }),
    " All offline data synced"
  ] });
}
function buildIdFrom(html) {
  const m = html.match(/\/_next\/static\/([^/"']+)\/_(?:build|ssg)Manifest/);
  return m ? m[1] : null;
}
function scriptFingerprintFrom(html) {
  const matches = Array.from(html.matchAll(/<script[^>]+src="([^"]*\/_next\/static\/[^"]+)"/g)).map((m) => m[1]);
  if (matches.length === 0) return null;
  return matches.sort().join("|");
}
function fingerprintFrom(html) {
  return buildIdFrom(html) ?? scriptFingerprintFrom(html);
}
function PwaUpdater({
  checkIntervalMs = 6e4,
  className = "",
  message = "A new version is available.",
  actionLabel = "Update now",
  tone = "dark"
}) {
  const [updateAvailable, setUpdateAvailable] = react.useState(false);
  react.useEffect(() => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    let stopped = false;
    let mine = null;
    const check = async () => {
      try {
        const res = await fetch(url, { cache: "no-store", credentials: "same-origin" });
        if (!res.ok) return;
        const fp = fingerprintFrom(await res.text());
        if (stopped || !fp) return;
        if (mine === null) {
          mine = fp;
        } else if (fp !== mine) {
          setUpdateAvailable(true);
        }
      } catch {
      }
    };
    void check();
    const id = setInterval(check, checkIntervalMs);
    const onFocus = () => void check();
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onFocus);
    return () => {
      stopped = true;
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onFocus);
    };
  }, [checkIntervalMs]);
  const applyUpdate = async () => {
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {
        })));
      }
    } catch {
    }
    window.location.reload();
  };
  if (!updateAvailable) return null;
  const themed = tone === "theme";
  const bar = themed ? "bg-primary text-primary-foreground" : "bg-slate-900 text-white";
  const button = themed ? "bg-background text-foreground hover:bg-background/90" : "bg-white text-slate-900 hover:bg-slate-100";
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      role: "status",
      className: `flex w-full items-center justify-center gap-3 px-4 py-2 text-center text-sm font-semibold ${bar} ${className}`,
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.RefreshCw, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { children: message }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onClick: () => void applyUpdate(),
            className: `min-h-6 rounded-full px-3 py-0.5 text-xs font-bold ${button}`,
            children: actionLabel
          }
        )
      ]
    }
  );
}
function useOnlineStatus() {
  const [online, setOnline] = react.useState(true);
  react.useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") setOnline(navigator.onLine);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return online;
}
function registerServiceWorker(swUrl = "/sw.js") {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (process.env.NODE_ENV !== "production") return;
  navigator.serviceWorker.register(swUrl, { scope: "/" }).catch(() => {
  });
}
function useOfflineSync(opts = {}) {
  const { getPendingCount, pollMs = 4e3 } = opts;
  const isOnline = useOnlineStatus();
  const [pendingCount, setPendingCount] = react.useState(0);
  const fnRef = react.useRef(getPendingCount);
  fnRef.current = getPendingCount;
  const tick = react.useCallback(async () => {
    if (!fnRef.current) return;
    try {
      const n = await fnRef.current();
      setPendingCount(Number.isFinite(n) ? n : 0);
    } catch {
    }
  }, []);
  react.useEffect(() => {
    if (!getPendingCount) return;
    void tick();
    const id = setInterval(tick, pollMs);
    return () => clearInterval(id);
  }, [getPendingCount, pollMs, tick]);
  return { isOnline, pendingCount, syncing: isOnline && pendingCount > 0 };
}
function OfflineBar({
  getPendingCount,
  availableOffline,
  disabledOffline,
  onSyncNow,
  swUrl = "/sw.js",
  registerSW = true,
  showUpdater = true,
  className
}) {
  react.useEffect(() => {
    if (registerSW) registerServiceWorker(swUrl);
  }, [registerSW, swUrl]);
  const { isOnline, pendingCount, syncing } = useOfflineSync({ getPendingCount });
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    showUpdater ? /* @__PURE__ */ jsxRuntime.jsx(PwaUpdater, {}) : null,
    /* @__PURE__ */ jsxRuntime.jsx(
      OfflineSyncBanner,
      {
        isOnline,
        pendingCount,
        syncing,
        availableOffline,
        disabledOffline,
        onSyncNow,
        className
      }
    )
  ] });
}
var PAYMENT_METHODS = [
  { value: "", label: "Not configured" },
  { value: "mpesa", label: "M-Pesa (Mobile)" },
  { value: "mpesa_b2b", label: "M-Pesa B2B (Paybill)" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" }
];
var inputCls = "w-full rounded-lg border border-input bg-transparent px-4 py-2 text-sm focus:ring-1 focus:ring-ring focus:outline-none";
var labelCls = "text-sm font-medium";
var sectionLabelCls = "text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3";
function SupplierForm({
  initialValues,
  isEdit = false,
  onSubmit,
  onSuccess,
  onCancel,
  onError,
  renderBankFields,
  hidePaymentConfig = false,
  className = "",
  submitLabel
}) {
  const iv = initialValues ?? {};
  const [name, setName] = react.useState(iv.name ?? "");
  const [contact, setContact] = react.useState(iv.contact_person ?? "");
  const [email, setEmail] = react.useState(iv.email ?? "");
  const [phone, setPhone] = react.useState(iv.phone ?? "");
  const [address, setAddress] = react.useState(iv.address ?? "");
  const [notes, setNotes] = react.useState(iv.notes ?? "");
  const [taxPin, setTaxPin] = react.useState(iv.tax_pin || iv.tax_number || "");
  const [paymentMethod, setPaymentMethod] = react.useState(
    iv.payment_method_type ?? ""
  );
  const [mpesaPhone, setMpesaPhone] = react.useState(iv.mpesa_phone ?? "");
  const [mpesaBusinessName, setMpesaBusinessName] = react.useState(iv.mpesa_business_name ?? "");
  const [bankAccount, setBankAccount] = react.useState(iv.bank_account_number ?? "");
  const [bankName, setBankName] = react.useState(iv.bank_name ?? "");
  const [bankCode, setBankCode] = react.useState("");
  const [bankBranch, setBankBranch] = react.useState(iv.bank_branch ?? "");
  const [autoPay, setAutoPay] = react.useState(iv.auto_pay_enabled ?? false);
  const [requiresInvoice, setRequiresInvoice] = react.useState(
    iv.requires_invoice_before_payment ?? false
  );
  const [paymentTerms, setPaymentTerms] = react.useState(
    iv.payment_terms_days != null ? String(iv.payment_terms_days) : ""
  );
  const [creditLimit, setCreditLimit] = react.useState(
    iv.credit_limit != null ? String(iv.credit_limit) : ""
  );
  const [pending, setPending] = react.useState(false);
  const [error, setError] = react.useState(null);
  const isMpesa = paymentMethod === "mpesa" || paymentMethod === "mpesa_b2b";
  const isBank = paymentMethod === "bank_transfer";
  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Supplier name is required");
      return;
    }
    setError(null);
    setPending(true);
    const payload = {
      name: name.trim(),
      contact_person: contact.trim() || void 0,
      email: email.trim() || void 0,
      phone: phone.trim() || void 0,
      address: address.trim() || void 0,
      notes: notes.trim() || void 0,
      // KRA PINs are upper-case (e.g. A005049885J); normalise so lookups and eTIMS match.
      tax_pin: taxPin.trim().toUpperCase() || void 0,
      payment_method_type: hidePaymentConfig ? void 0 : paymentMethod || void 0,
      mpesa_phone: !hidePaymentConfig && isMpesa ? mpesaPhone.trim() || void 0 : void 0,
      mpesa_business_name: !hidePaymentConfig && isMpesa ? mpesaBusinessName.trim() || void 0 : void 0,
      bank_account_number: !hidePaymentConfig && isBank ? bankAccount.trim() || void 0 : void 0,
      bank_name: !hidePaymentConfig && isBank ? bankName.trim() || void 0 : void 0,
      bank_branch: !hidePaymentConfig && isBank ? bankBranch.trim() || void 0 : void 0,
      auto_pay_enabled: !hidePaymentConfig ? autoPay || void 0 : void 0,
      requires_invoice_before_payment: !hidePaymentConfig ? requiresInvoice || void 0 : void 0,
      payment_terms_days: !hidePaymentConfig && paymentTerms ? Number(paymentTerms) : void 0,
      credit_limit: !hidePaymentConfig && creditLimit ? Number(creditLimit) : void 0
    };
    try {
      const created = await onSubmit(payload);
      onSuccess?.(created);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save supplier. Please try again.";
      setError(msg);
      onError?.(msg);
    } finally {
      setPending(false);
    }
  }
  return /* @__PURE__ */ jsxRuntime.jsxs("form", { onSubmit: handleSubmit, className: `space-y-5 ${className}`, children: [
    /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: sectionLabelCls, children: "Basic Information" }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Supplier Name *" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              className: inputCls,
              placeholder: "e.g. Acme Supplies Ltd",
              value: name,
              onChange: (e) => setName(e.target.value),
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Contact Person" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              className: inputCls,
              placeholder: "Full name",
              value: contact,
              onChange: (e) => setContact(e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Email" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                type: "email",
                placeholder: "email@example.com",
                value: email,
                onChange: (e) => setEmail(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Phone" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                placeholder: "+254 700 000000",
                value: phone,
                onChange: (e) => setPhone(e.target.value)
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "KRA PIN" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              className: `${inputCls} uppercase`,
              placeholder: "e.g. A000000000B",
              value: taxPin,
              onChange: (e) => setTaxPin(e.target.value),
              autoComplete: "off"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-xs text-muted-foreground", children: "Prefills on expenses and bills for this supplier so purchases can be recorded with KRA eTIMS (input VAT)." })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Address" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              className: inputCls,
              placeholder: "Physical or postal address",
              value: address,
              onChange: (e) => setAddress(e.target.value)
            }
          )
        ] })
      ] })
    ] }),
    !hidePaymentConfig && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "border-t border-border pt-5", children: [
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: sectionLabelCls, children: "Payment Configuration" }),
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Payment Method" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "select",
            {
              value: paymentMethod,
              onChange: (e) => setPaymentMethod(e.target.value),
              className: inputCls,
              children: PAYMENT_METHODS.map((m) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: m.value, children: m.label }, m.value))
            }
          )
        ] }),
        isMpesa && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "M-Pesa Phone" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                placeholder: "254700000000",
                value: mpesaPhone,
                onChange: (e) => setMpesaPhone(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Business Name" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                placeholder: "Paybill business name",
                value: mpesaBusinessName,
                onChange: (e) => setMpesaBusinessName(e.target.value)
              }
            )
          ] })
        ] }),
        isBank && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-4", children: [
          renderBankFields ? renderBankFields({
            bankName,
            bankCode,
            accountNumber: bankAccount,
            onChange: (patch) => {
              if (patch.bank_name !== void 0) setBankName(patch.bank_name);
              if (patch.bank_code !== void 0) setBankCode(patch.bank_code);
              if (patch.account_number !== void 0) setBankAccount(patch.account_number);
            }
          }) : /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Bank Name" }),
              /* @__PURE__ */ jsxRuntime.jsx(
                "input",
                {
                  className: inputCls,
                  placeholder: "Bank name",
                  value: bankName,
                  onChange: (e) => setBankName(e.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Account Number" }),
              /* @__PURE__ */ jsxRuntime.jsx(
                "input",
                {
                  className: inputCls,
                  placeholder: "Account number",
                  value: bankAccount,
                  onChange: (e) => setBankAccount(e.target.value)
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Branch (optional)" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                placeholder: "Branch name",
                value: bankBranch,
                onChange: (e) => setBankBranch(e.target.value)
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Payment Terms (days)" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                type: "number",
                min: "0",
                placeholder: "e.g. 30",
                value: paymentTerms,
                onChange: (e) => setPaymentTerms(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Credit Limit" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                className: inputCls,
                type: "number",
                min: "0",
                placeholder: "0",
                value: creditLimit,
                onChange: (e) => setCreditLimit(e.target.value)
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-col gap-3 pt-1", children: [
          /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-center gap-3 cursor-pointer", children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "checkbox",
                checked: autoPay,
                onChange: (e) => setAutoPay(e.target.checked),
                className: "rounded"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm", children: "Enable Auto-Pay (automatically trigger payout on PO receipt)" })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-center gap-3 cursor-pointer", children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "checkbox",
                checked: requiresInvoice,
                onChange: (e) => setRequiresInvoice(e.target.checked),
                className: "rounded"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm", children: "Requires Invoice Before Payment" })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx("label", { className: labelCls, children: "Notes" }),
      /* @__PURE__ */ jsxRuntime.jsx(
        "textarea",
        {
          placeholder: "Additional notes about this supplier...",
          value: notes,
          onChange: (e) => setNotes(e.target.value),
          rows: 2,
          className: `${inputCls} resize-none`
        }
      )
    ] }),
    error && /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-sm text-destructive", children: error }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex gap-3 pt-2", children: [
      onCancel && /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          type: "button",
          onClick: onCancel,
          className: "flex-1 rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-accent transition-colors",
          children: "Cancel"
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          type: "submit",
          disabled: pending,
          className: "flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity",
          children: pending ? "Saving..." : submitLabel ?? (isEdit ? "Update" : "Create")
        }
      )
    ] })
  ] });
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

// src/components/data-table/types.ts
function cellText(v) {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString();
  return String(v);
}
function compareValues(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return a === b ? 0 : a ? -1 : 1;
  const an = Number(a);
  const bn = Number(b);
  if (!Number.isNaN(an) && !Number.isNaN(bn) && String(a).trim() !== "" && String(b).trim() !== "") {
    return an - bn;
  }
  return cellText(a).localeCompare(cellText(b), void 0, { sensitivity: "base", numeric: true });
}
function cx2(...classes) {
  return classes.filter(Boolean).join(" ");
}

// src/components/branding/codevertex-icon.ts
var CODEVERTEX_ICON_DATA_URI = "data:image/png;base64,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";

// src/components/branding/powered-by-style.ts
var BRAND_ORANGE = "#E8631E";
var BRAND_ORANGE_ON_LIGHT = "#B84A12";
var NAME_CLASS = "cvx-powered-by-name";
var NAME_STYLE = `.${NAME_CLASS}{color:${BRAND_ORANGE_ON_LIGHT}}.dark .${NAME_CLASS},[data-theme="dark"] .${NAME_CLASS}{color:${BRAND_ORANGE}}`;
var CODEVERTEX_ICON_URL = CODEVERTEX_ICON_DATA_URI;
function PoweredByBadge({
  iconUrl = CODEVERTEX_ICON_URL,
  variant = "card",
  layout = "row",
  iconClassName,
  href = "https://codevertexafrica.com",
  className,
  partner
}) {
  const stacked = layout === "stacked";
  const iconSize = iconClassName ?? (stacked ? "h-10 w-10" : "h-7 w-7");
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "a",
    {
      href,
      target: "_blank",
      rel: "noopener noreferrer",
      className: cx2(
        // max-w-full: on a 320 px phone the one-line row is wider than the screen, so it wraps
        // between "Powered by" and the name instead of pushing the page sideways.
        "inline-flex max-w-full items-center gap-2.5 transition-shadow",
        variant === "card" && (stacked ? "rounded-3xl bg-card pl-2 pr-5 py-2 shadow-md ring-1 ring-black/5 hover:shadow-lg" : "rounded-full bg-card pl-1.5 pr-4 py-1.5 shadow-md ring-1 ring-black/5 hover:shadow-lg"),
        className
      ),
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("style", { children: NAME_STYLE }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "shrink-0 flex items-center justify-center rounded-2xl bg-white ring-1 ring-black/5 shadow-sm p-1", children: /* @__PURE__ */ jsxRuntime.jsx("img", { src: iconUrl, alt: "Codevertex", className: cx2(iconSize, "object-contain") }) }),
        stacked ? /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "flex flex-col items-start leading-tight text-left uppercase", children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-[10px] font-bold tracking-wider text-foreground", children: "Powered by" }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-sm font-extrabold tracking-wide whitespace-nowrap", children: /* @__PURE__ */ jsxRuntime.jsx("span", { className: NAME_CLASS, children: "Codevertex Africa Limited" }) }),
          partner && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-[9px] font-semibold tracking-wide text-muted-foreground whitespace-nowrap", children: [
            "Sold & supported by ",
            partner.name
          ] })
        ] }) : /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "min-w-0 text-xs font-extrabold uppercase tracking-wide", children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "whitespace-nowrap text-foreground", children: "Powered by" }),
          " ",
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx2(NAME_CLASS, "whitespace-nowrap"), children: "Codevertex Africa Limited" }),
          partner && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
            /* @__PURE__ */ jsxRuntime.jsx("span", { className: "text-foreground/40 mx-1.5", children: "|" }),
            partner.logoUrl && /* @__PURE__ */ jsxRuntime.jsx(
              "img",
              {
                src: partner.logoUrl,
                alt: partner.name,
                className: "inline-block h-4 w-4 rounded-sm object-contain align-middle mr-1"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-foreground/70 normal-case font-semibold", children: [
              "Sold & supported by ",
              partner.name
            ] })
          ] })
        ] })
      ]
    }
  );
}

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
function createDataImage(names) {
  return Image2__default.default.extend({
    addAttributes() {
      const base = this.parent?.() ?? {};
      const extra = Object.fromEntries(
        names.map((name) => [
          name,
          {
            default: null,
            parseHTML: (el) => el.getAttribute(name),
            renderHTML: (attrs) => attrs[name] ? { [name]: attrs[name] } : {}
          }
        ])
      );
      return { ...base, ...extra };
    }
  });
}
function cx3(...classes) {
  return classes.filter(Boolean).join(" ");
}
var EMAIL_FONT_SIZES = [
  { label: "Small", value: "12px" },
  { label: "Normal", value: null },
  { label: "Large", value: "18px" },
  { label: "Huge", value: "28px" }
];
var EMAIL_COLORS = [
  "#000000",
  "#434343",
  "#666666",
  "#999999",
  "#c00000",
  "#e69138",
  "#bf9000",
  "#38761d",
  "#134f5c",
  "#0b5394",
  "#351c75",
  "#741b47",
  "#ff0000",
  "#ff9900",
  "#ffff00",
  "#00ff00"
];
function Btn({
  icon: Icon,
  label,
  active,
  disabled,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      title: label,
      "aria-label": label,
      "aria-pressed": active,
      disabled,
      onMouseDown: (e) => e.preventDefault(),
      onClick,
      className: cx3(
        "inline-flex size-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
        active && "bg-accent text-foreground"
      ),
      children: /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "size-4", "aria-hidden": true })
    }
  );
}
function Menu({
  icon,
  label,
  up,
  children
}) {
  const [open, setOpen] = react.useState(false);
  const ref = react.useRef(null);
  react.useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { ref, className: "relative", children: [
    /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon, label, active: open, onClick: () => setOpen((v) => !v) }),
    open && /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        role: "menu",
        className: cx3(
          "absolute left-0 z-50 min-w-36 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md",
          up ? "bottom-full mb-1" : "top-full mt-1"
        ),
        children: children(() => setOpen(false))
      }
    )
  ] });
}
function Swatches({ onPick, clearLabel, onClear }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "w-44 p-1", children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "grid grid-cols-8 gap-1", children: EMAIL_COLORS.map((c) => /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        title: c,
        "aria-label": c,
        onMouseDown: (e) => e.preventDefault(),
        onClick: () => onPick(c),
        className: "size-4 rounded-sm border border-border",
        style: { background: c }
      },
      c
    )) }),
    /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        onMouseDown: (e) => e.preventDefault(),
        onClick: onClear,
        className: "mt-2 w-full rounded px-2 py-1 text-left text-xs hover:bg-accent",
        children: clearLabel
      }
    )
  ] });
}
var sep = /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-0.5 h-5 w-px bg-border", "aria-hidden": true });
function EmailToolbar({ editor, position, onPickImage }) {
  const up = position === "bottom";
  const setLink = react.useCallback(() => {
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Link URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);
  const chain = () => editor.chain().focus();
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      role: "toolbar",
      "aria-label": "Formatting",
      className: cx3("flex flex-wrap items-center gap-0.5 bg-muted/30 p-1", up ? "border-t border-border" : "border-b border-border"),
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Undo2, label: "Undo (Ctrl+Z)", disabled: !editor.can().undo(), onClick: () => chain().undo().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Redo2, label: "Redo (Ctrl+Y)", disabled: !editor.can().redo(), onClick: () => chain().redo().run() }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Menu, { icon: lucideReact.Type, label: "Text size", up, children: (close) => EMAIL_FONT_SIZES.map((s) => /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onMouseDown: (e) => e.preventDefault(),
            onClick: () => {
              if (s.value) chain().setFontSize(s.value).run();
              else chain().unsetFontSize().run();
              close();
            },
            className: "block w-full rounded px-2 py-1 text-left hover:bg-accent",
            style: { fontSize: s.value ?? void 0 },
            children: s.label
          },
          s.label
        )) }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Bold, label: "Bold (Ctrl+B)", active: editor.isActive("bold"), onClick: () => chain().toggleBold().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Italic, label: "Italic (Ctrl+I)", active: editor.isActive("italic"), onClick: () => chain().toggleItalic().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Underline, label: "Underline (Ctrl+U)", active: editor.isActive("underline"), onClick: () => chain().toggleUnderline().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Menu, { icon: lucideReact.Baseline, label: "Text colour", up, children: (close) => /* @__PURE__ */ jsxRuntime.jsx(
          Swatches,
          {
            clearLabel: "Default colour",
            onPick: (c) => {
              chain().setColor(c).run();
              close();
            },
            onClear: () => {
              chain().unsetColor().run();
              close();
            }
          }
        ) }),
        /* @__PURE__ */ jsxRuntime.jsx(Menu, { icon: lucideReact.Highlighter, label: "Highlight", up, children: (close) => /* @__PURE__ */ jsxRuntime.jsx(
          Swatches,
          {
            clearLabel: "No highlight",
            onPick: (c) => {
              chain().setHighlight({ color: c }).run();
              close();
            },
            onClear: () => {
              chain().unsetHighlight().run();
              close();
            }
          }
        ) }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.AlignLeft, label: "Align left", active: editor.isActive({ textAlign: "left" }), onClick: () => chain().setTextAlign("left").run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.AlignCenter, label: "Align centre", active: editor.isActive({ textAlign: "center" }), onClick: () => chain().setTextAlign("center").run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.AlignRight, label: "Align right", active: editor.isActive({ textAlign: "right" }), onClick: () => chain().setTextAlign("right").run() }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.ListOrdered, label: "Numbered list", active: editor.isActive("orderedList"), onClick: () => chain().toggleOrderedList().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.List, label: "Bulleted list", active: editor.isActive("bulletList"), onClick: () => chain().toggleBulletList().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Quote, label: "Quote", active: editor.isActive("blockquote"), onClick: () => chain().toggleBlockquote().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Strikethrough, label: "Strikethrough", active: editor.isActive("strike"), onClick: () => chain().toggleStrike().run() }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Link2, label: "Insert link (Ctrl+K)", active: editor.isActive("link"), onClick: setLink }),
        onPickImage && /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.ImagePlus, label: "Insert image", onClick: onPickImage }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.RemoveFormatting, label: "Remove formatting", onClick: () => chain().unsetAllMarks().clearNodes().run() })
      ]
    }
  );
}

// src/components/rich-text-editor/mentions.ts
var MENTION_LIMIT = 8;
function filterMentions(options, query, limit = MENTION_LIMIT) {
  const q = query.trim().toLowerCase();
  if (!q) return options.slice(0, limit);
  const starts = [];
  const contains = [];
  for (const o of options) {
    const label = o.label.toLowerCase();
    if (label.split(/\s+/).some((w) => w.startsWith(q))) {
      starts.push(o);
      if (starts.length >= limit) break;
    } else if (label.includes(q) || (o.description ?? "").toLowerCase().includes(q)) {
      contains.push(o);
    }
  }
  return [...starts, ...contains].slice(0, limit);
}
function cx4(...classes) {
  return classes.filter(Boolean).join(" ");
}
function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      "aria-label": label,
      "aria-pressed": active,
      title: label,
      disabled,
      onMouseDown: (e) => e.preventDefault(),
      onClick,
      className: cx4(
        "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40",
        active && "bg-primary/10 text-primary"
      ),
      children: /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "size-4", "aria-hidden": true })
    }
  );
}
function Toolbar({ editor }) {
  const setLink = react.useCallback(() => {
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Link URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 p-1.5", children: [
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Bold, label: "Bold", active: editor.isActive("bold"), onClick: () => editor.chain().focus().toggleBold().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Italic, label: "Italic", active: editor.isActive("italic"), onClick: () => editor.chain().focus().toggleItalic().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Strikethrough, label: "Strikethrough", active: editor.isActive("strike"), onClick: () => editor.chain().focus().toggleStrike().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Heading2, label: "Heading", active: editor.isActive("heading", { level: 2 }), onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Heading3, label: "Subheading", active: editor.isActive("heading", { level: 3 }), onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.List, label: "Bullet list", active: editor.isActive("bulletList"), onClick: () => editor.chain().focus().toggleBulletList().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.ListOrdered, label: "Numbered list", active: editor.isActive("orderedList"), onClick: () => editor.chain().focus().toggleOrderedList().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Link2, label: "Add link", active: editor.isActive("link"), onClick: setLink }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Link2Off, label: "Remove link", disabled: !editor.isActive("link"), onClick: () => editor.chain().focus().unsetLink().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Undo2, label: "Undo", disabled: !editor.can().undo(), onClick: () => editor.chain().focus().undo().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Redo2, label: "Redo", disabled: !editor.can().redo(), onClick: () => editor.chain().focus().redo().run() })
  ] });
}
function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  id,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  mentions,
  variant = "default",
  toolbarPosition = "top",
  showToolbar = true,
  onUploadImage,
  imageDataAttributes,
  onSubmitShortcut,
  minHeight,
  autoFocus,
  apiRef
}) {
  const email = variant === "email";
  const uploadRef = react.useRef(onUploadImage);
  uploadRef.current = onUploadImage;
  const submitRef = react.useRef(onSubmitShortcut);
  submitRef.current = onSubmitShortcut;
  const [imagesOn] = react.useState(() => onUploadImage !== void 0);
  const [imageAttrs] = react.useState(() => imageDataAttributes ?? []);
  const fileRef = react.useRef(null);
  const boxRef = react.useRef(null);
  const mentionsRef = react.useRef(mentions ?? []);
  mentionsRef.current = mentions ?? [];
  const [suggest, setSuggest] = react.useState(null);
  const suggestRef = react.useRef(null);
  suggestRef.current = suggest;
  const [mentionsOn] = react.useState(() => mentions !== void 0);
  async function insertImage(view, file) {
    const upload = uploadRef.current;
    if (!upload) return;
    try {
      const img = await upload(file);
      const node = view.state.schema.nodes.image?.create({ src: img.src, alt: img.alt ?? file.name, ...img.attrs ?? {} });
      if (node) view.dispatch(view.state.tr.replaceSelectionWith(node));
    } catch {
    }
  }
  const editor = react$1.useEditor({
    immediatelyRender: false,
    editable: !disabled,
    autofocus: autoFocus ? "end" : false,
    extensions: [
      StarterKit__default.default.configure({
        heading: { levels: [2, 3] },
        // Use our own Link config below (safe protocols + branded styling).
        link: false
      }),
      Link__default.default.configure({
        openOnClick: false,
        autolink: true,
        // Only allow safe schemes — strips javascript:/data: etc.
        protocols: ["http", "https", "mailto"],
        HTMLAttributes: { rel: "noopener noreferrer nofollow", class: "text-primary underline" }
      }),
      ...email ? [
        extensionTextStyle.TextStyle,
        extensionTextStyle.Color,
        extensionTextStyle.FontSize,
        Highlight__default.default.configure({ multicolor: true }),
        TextAlign__default.default.configure({ types: ["heading", "paragraph"] }),
        ...placeholder ? [extensions.Placeholder.configure({ placeholder })] : []
      ] : [],
      ...imagesOn ? [createDataImage(imageAttrs).configure({ inline: true, allowBase64: false })] : [],
      ...mentionsOn ? [
        Mention__default.default.configure({
          HTMLAttributes: { class: "rounded bg-primary/10 px-1 font-medium text-primary" },
          renderText: ({ node }) => `@${node.attrs.label ?? node.attrs.id}`,
          suggestion: {
            char: "@",
            items: ({ query }) => filterMentions(mentionsRef.current, query),
            render: () => {
              const show = (p) => {
                const caret = p.clientRect?.();
                const box = boxRef.current?.getBoundingClientRect();
                if (!caret || !box || p.items.length === 0) {
                  setSuggest(null);
                  return;
                }
                setSuggest((prev) => ({
                  items: p.items,
                  index: prev ? Math.min(prev.index, p.items.length - 1) : 0,
                  top: caret.bottom - box.top + 4,
                  left: Math.max(0, Math.min(caret.left - box.left, box.width - 240)),
                  command: p.command
                }));
              };
              return {
                onStart: show,
                onUpdate: show,
                onKeyDown: ({ event }) => {
                  const s = suggestRef.current;
                  if (!s) return false;
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    setSuggest({ ...s, index: (s.index + step + s.items.length) % s.items.length });
                    return true;
                  }
                  if (event.key === "Enter" || event.key === "Tab") {
                    const item = s.items[s.index];
                    if (item) s.command({ id: item.id, label: item.label });
                    return true;
                  }
                  if (event.key === "Escape") {
                    setSuggest(null);
                    return true;
                  }
                  return false;
                },
                onExit: () => setSuggest(null)
              };
            }
          }
        })
      ] : []
    ],
    content: value || "",
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && submitRef.current) {
          event.preventDefault();
          submitRef.current();
          return true;
        }
        return false;
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!uploadRef.current || files.length === 0) return false;
        event.preventDefault();
        files.forEach((f) => void insertImage(view, f));
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!uploadRef.current || files.length === 0) return false;
        event.preventDefault();
        files.forEach((f) => void insertImage(view, f));
        return true;
      },
      attributes: {
        class: cx4(
          "prose-editor w-full px-3 py-2 text-sm text-foreground focus:outline-none",
          !minHeight && "min-h-[140px]",
          disabled && "cursor-not-allowed opacity-60"
        ),
        ...placeholder ? { "data-placeholder": placeholder } : {},
        ...minHeight ? { style: `min-height: ${minHeight}` } : {},
        // The editable area is a textbox for assistive technology; name it from the props.
        role: "textbox",
        "aria-multiline": "true",
        ...ariaLabel ? { "aria-label": ariaLabel } : {},
        ...ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {},
        ...ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {},
        ...disabled ? { "aria-disabled": "true" } : {}
      }
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      onChange(html === "<p></p>" ? "" : html);
    }
  });
  react.useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || "";
    if (next !== current && !(next === "" && current === "<p></p>")) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [value, editor]);
  react.useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);
  react.useEffect(() => {
    if (!apiRef || !editor) return;
    apiRef.current = {
      pickImage: () => fileRef.current?.click(),
      focus: () => editor.commands.focus(),
      insertHtml: (html) => editor.chain().focus().insertContent(html).run()
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, editor]);
  if (!editor) {
    return /* @__PURE__ */ jsxRuntime.jsx("div", { className: cx4("rounded-lg border border-input bg-background", className), children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: "h-[180px] animate-pulse rounded-lg bg-muted/40" }) });
  }
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      id,
      ref: boxRef,
      className: cx4(
        // overflow stays visible while the mention list is open so the list is not clipped.
        "relative rounded-lg border border-input bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring",
        // Mention list and the email toolbar's menus must not be clipped.
        suggest || email ? "overflow-visible" : "overflow-hidden",
        className
      ),
      children: [
        showToolbar && toolbarPosition === "top" && (email ? /* @__PURE__ */ jsxRuntime.jsx(EmailToolbar, { editor, position: "top", onPickImage: imagesOn ? () => fileRef.current?.click() : void 0 }) : /* @__PURE__ */ jsxRuntime.jsx(Toolbar, { editor })),
        /* @__PURE__ */ jsxRuntime.jsx(react$1.EditorContent, { editor }),
        showToolbar && toolbarPosition === "bottom" && (email ? /* @__PURE__ */ jsxRuntime.jsx(EmailToolbar, { editor, position: "bottom", onPickImage: imagesOn ? () => fileRef.current?.click() : void 0 }) : /* @__PURE__ */ jsxRuntime.jsx(Toolbar, { editor })),
        imagesOn && /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            ref: fileRef,
            type: "file",
            accept: "image/*",
            multiple: true,
            hidden: true,
            onChange: (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              files.forEach((f) => void insertImage(editor.view, f));
            }
          }
        ),
        suggest && /* @__PURE__ */ jsxRuntime.jsx(
          "ul",
          {
            role: "listbox",
            "aria-label": "People to mention",
            className: "absolute z-50 max-h-64 w-60 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md",
            style: { top: suggest.top, left: suggest.left },
            children: suggest.items.map((item, i) => /* @__PURE__ */ jsxRuntime.jsx("li", { role: "option", "aria-selected": i === suggest.index, children: /* @__PURE__ */ jsxRuntime.jsxs(
              "button",
              {
                type: "button",
                onMouseDown: (e) => e.preventDefault(),
                onClick: () => suggest.command({ id: item.id, label: item.label }),
                className: cx4(
                  "flex w-full flex-col items-start rounded px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground",
                  i === suggest.index && "bg-accent text-accent-foreground"
                ),
                children: [
                  /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate font-medium", children: item.label }),
                  item.description && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate text-xs text-muted-foreground", children: item.description })
                ]
              }
            ) }, item.id))
          }
        )
      ]
    }
  );
}
var RichText = RichTextEditor;
function BulkActionBar({
  selectedKeys,
  actions,
  onClear
}) {
  const count = selectedKeys.length;
  if (count === 0) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2", children: [
    /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-xs font-semibold text-foreground", children: [
      count,
      " selected"
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        type: "button",
        onClick: onClear,
        className: "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground",
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-3 w-3" }),
          " Clear"
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "h-4 w-px bg-border" }),
    actions.map((a) => /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        type: "button",
        disabled: a.disabled,
        onClick: () => a.onClick(selectedKeys),
        className: cx2(
          "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
          a.variant === "destructive" ? "border-destructive/40 text-destructive hover:bg-destructive/10" : "border-input text-foreground hover:bg-accent",
          a.disabled && "opacity-50 cursor-not-allowed"
        ),
        children: [
          a.icon,
          a.label
        ]
      },
      a.key
    ))
  ] });
}
function AnchoredPopover({
  open,
  onClose,
  anchorRef,
  children,
  align = "start",
  width = 240
}) {
  const panelRef = react.useRef(null);
  const [pos, setPos] = react.useState(null);
  react.useLayoutEffect(() => {
    if (!open) return;
    const anchor = anchorRef.current;
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    let left = align === "end" ? r.right - width : r.left;
    left = Math.max(8, Math.min(left, vw - width - 8));
    const spaceBelow = window.innerHeight - r.bottom;
    const top = spaceBelow < 260 && r.top > 300 ? Math.max(8, r.top - 8 - 300) : r.bottom + 4;
    setPos(toFixedFrame(anchor, top, left));
  }, [open, anchorRef, align, width]);
  react.useEffect(() => {
    if (!open) return;
    function onDocClick(e) {
      const t = e.target;
      if (panelRef.current?.contains(t)) return;
      if (anchorRef.current?.contains(t)) return;
      onClose();
    }
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    function onScroll(e) {
      if (panelRef.current?.contains(e.target)) return;
      onClose();
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onClose);
    };
  }, [open, onClose, anchorRef]);
  if (!open || !pos) return null;
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      ref: panelRef,
      style: { position: "fixed", top: pos.top, left: pos.left, width, zIndex: 60 },
      className: "rounded-lg border border-border bg-background shadow-lg p-2 text-sm",
      children
    }
  );
}
function loadHiddenColumns(storageKey, columns) {
  const defaults = new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key));
  if (!storageKey || typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(`dt-cols:${storageKey}`);
    if (!raw) return defaults;
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return new Set(arr.filter((k) => typeof k === "string"));
  } catch {
  }
  return defaults;
}
function ColumnVisibilityButton({
  columns,
  hidden,
  onChange,
  storageKey
}) {
  const [open, setOpen] = react.useState(false);
  const btnRef = react.useRef(null);
  react.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(`dt-cols:${storageKey}`, JSON.stringify([...hidden]));
    } catch {
    }
  }, [hidden, storageKey]);
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
      "button",
      {
        ref: btnRef,
        type: "button",
        onClick: () => setOpen((v) => !v),
        className: cx2(
          "inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-medium",
          "text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        ),
        title: "Show / hide columns",
        children: [
          /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Columns3, { className: "h-3.5 w-3.5" }),
          "Columns",
          hidden.size > 0 && /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-[10px] text-primary font-semibold", children: [
            hidden.size,
            " hidden"
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsxs(AnchoredPopover, { open, onClose: () => setOpen(false), anchorRef: btnRef, align: "end", width: 220, children: [
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: "px-1.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground", children: "Columns" }),
      /* @__PURE__ */ jsxRuntime.jsx("ul", { className: "max-h-64 overflow-y-auto space-y-0.5", children: columns.map((c) => /* @__PURE__ */ jsxRuntime.jsx("li", { children: /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-center gap-2 rounded px-1.5 py-1 hover:bg-accent cursor-pointer text-xs", children: [
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            type: "checkbox",
            checked: !hidden.has(c.key),
            onChange: () => {
              const next = new Set(hidden);
              if (next.has(c.key)) next.delete(c.key);
              else next.add(c.key);
              onChange(next);
            },
            className: "h-3.5 w-3.5 rounded border-input"
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate", children: c.label })
      ] }) }, c.key)) })
    ] })
  ] });
}
function Checkbox({ checked, indeterminate, onChange, disabled, className, ...rest }) {
  const active = checked || indeterminate;
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      role: "checkbox",
      "aria-checked": indeterminate ? "mixed" : checked,
      "aria-label": rest["aria-label"] ?? "Select row",
      disabled,
      onClick: (e) => {
        e.stopPropagation();
        onChange(!checked);
      },
      className: cx2(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:border-primary/60",
        disabled && "opacity-40 cursor-not-allowed",
        className
      ),
      children: indeterminate ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Minus, { className: "h-3 w-3" }) : checked ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Check, { className: "h-3 w-3" }) : null
    }
  );
}
function SortButton({
  dir,
  onCycle
}) {
  const Icon = dir === "asc" ? lucideReact.ArrowUp : dir === "desc" ? lucideReact.ArrowDown : lucideReact.ArrowUpDown;
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      onClick: onCycle,
      "aria-label": "Sort column",
      className: cx2(
        "p-0.5 rounded transition-colors",
        dir ? "text-primary" : "text-muted-foreground/50 hover:text-foreground"
      ),
      children: /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "h-3.5 w-3.5" })
    }
  );
}
function FunnelFilter({
  options,
  state,
  onChange,
  debounceMs = DEFAULT_SEARCH_DELAY_MS
}) {
  const [open, setOpen] = react.useState(false);
  const [optionQuery, setOptionQuery] = react.useState("");
  const btnRef = react.useRef(null);
  const active = !!state && ((state.values?.length ?? 0) > 0 || !!state.query?.trim());
  const selected = react.useMemo(() => new Set(state?.values ?? []), [state]);
  const visibleOptions = react.useMemo(() => {
    const q = optionQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => (o.label ?? o.value).toLowerCase().includes(q));
  }, [options, optionQuery]);
  function commit(next) {
    const empty = !(next.values?.length ?? 0) && !next.query?.trim();
    onChange(empty ? void 0 : next);
  }
  const [draftQuery, setDraftQuery] = react.useState(state?.query ?? "");
  const committedQuery = state?.query ?? "";
  const lastCommitted = react.useRef(committedQuery);
  if (lastCommitted.current !== committedQuery) {
    lastCommitted.current = committedQuery;
    if (draftQuery !== committedQuery) setDraftQuery(committedQuery);
  }
  const stateRef = useLatestRef(state);
  const commitQuery = useDebouncedCallback((query) => {
    lastCommitted.current = query;
    commit({ ...stateRef.current, query });
  }, debounceMs);
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        ref: btnRef,
        type: "button",
        onClick: () => setOpen((v) => !v),
        "aria-label": "Filter column",
        className: cx2(
          "p-0.5 rounded transition-colors",
          active ? "text-primary" : "text-muted-foreground/50 hover:text-foreground"
        ),
        children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Filter, { className: cx2("h-3.5 w-3.5", active && "fill-primary/20") })
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsx(AnchoredPopover, { open, onClose: () => setOpen(false), anchorRef: btnRef, children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Search, { className: "absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" }),
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            autoFocus: true,
            value: draftQuery,
            onChange: (e) => {
              setDraftQuery(e.target.value);
              commitQuery(e.target.value);
            },
            onKeyDown: (e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) commitQuery.flush();
            },
            placeholder: "Contains\u2026",
            className: "w-full rounded-md border border-input bg-background pl-7 pr-2 py-1.5 text-xs focus:ring-1 focus:ring-ring focus:outline-none"
          }
        )
      ] }),
      options.length > 0 && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        options.length > 8 && /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            value: optionQuery,
            onChange: (e) => setOptionQuery(e.target.value),
            placeholder: "Search values\u2026",
            className: "w-full rounded-md border border-input bg-background px-2 py-1 text-xs focus:ring-1 focus:ring-ring focus:outline-none"
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs("ul", { className: "max-h-52 overflow-y-auto space-y-0.5", children: [
          visibleOptions.map((o) => {
            const isOn = selected.has(o.value);
            return /* @__PURE__ */ jsxRuntime.jsx("li", { children: /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-center gap-2 rounded px-1.5 py-1 hover:bg-accent cursor-pointer text-xs", children: [
              /* @__PURE__ */ jsxRuntime.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: isOn,
                  onChange: () => {
                    const values = isOn ? (state?.values ?? []).filter((v) => v !== o.value) : [...state?.values ?? [], o.value];
                    commit({ ...state, values });
                  },
                  className: "h-3.5 w-3.5 rounded border-input"
                }
              ),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate", children: o.label ?? (o.value === "" ? "(blank)" : o.value) })
            ] }) }, o.value);
          }),
          visibleOptions.length === 0 && /* @__PURE__ */ jsxRuntime.jsx("li", { className: "px-1.5 py-2 text-xs text-muted-foreground", children: "No values" })
        ] })
      ] }),
      active && /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          type: "button",
          onClick: () => {
            commitQuery.cancel();
            setDraftQuery("");
            onChange(void 0);
            setOptionQuery("");
          },
          className: "flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground",
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(lucideReact.X, { className: "h-3 w-3" }),
            " Clear filter"
          ]
        }
      )
    ] }) })
  ] });
}
function SkeletonBar({ widthClass = "w-3/4" }) {
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: `h-3.5 rounded bg-muted animate-pulse ${widthClass}` });
}
function TableFooter({
  page,
  totalPages,
  onPageChange,
  total,
  pageSize,
  shownCount
}) {
  const from = total != null && pageSize != null ? total === 0 ? 0 : (page - 1) * pageSize + 1 : null;
  const to = from != null && pageSize != null ? Math.min(from + shownCount - 1, total ?? from + shownCount - 1) : null;
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "\u2026") pages.push("\u2026");
  }
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-border", children: [
    /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-xs text-muted-foreground", children: from != null && to != null && total != null ? `Showing ${from} to ${to} of ${total} entries` : `Page ${page} of ${totalPages}` }),
    totalPages > 1 && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          type: "button",
          disabled: page <= 1,
          onClick: () => onPageChange(page - 1),
          "aria-label": "Previous page",
          className: "p-1.5 rounded-md border border-input text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-40 transition-colors",
          children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronLeft, { className: "h-3.5 w-3.5" })
        }
      ),
      pages.map(
        (p, i) => p === "\u2026" ? /* @__PURE__ */ jsxRuntime.jsx("span", { className: "px-1 text-xs text-muted-foreground", children: "\u2026" }, `gap-${i}`) : /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onClick: () => onPageChange(p),
            className: cx2(
              "min-w-[28px] rounded-md border px-2 py-1 text-xs font-medium transition-colors",
              p === page ? "border-primary bg-primary text-primary-foreground" : "border-input text-muted-foreground hover:text-foreground hover:bg-accent"
            ),
            children: p
          },
          p
        )
      ),
      /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          type: "button",
          disabled: page >= totalPages,
          onClick: () => onPageChange(page + 1),
          "aria-label": "Next page",
          className: "p-1.5 rounded-md border border-input text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-40 transition-colors",
          children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronRight, { className: "h-3.5 w-3.5" })
        }
      )
    ] })
  ] });
}
var ALIGN = { left: "text-left", right: "text-right", center: "text-center" };
var HIDE = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell"
};
var SKELETON_WIDTHS = ["w-5/6", "w-2/3", "w-3/4", "w-1/2"];
function FragmentRow({ children }) {
  return /* @__PURE__ */ jsxRuntime.jsx(jsxRuntime.Fragment, { children });
}
function DataTableDesktop(props) {
  const {
    visibleColumns,
    processedRows,
    rowKey,
    accessorOf,
    loading,
    loadingRows,
    error,
    onRetry,
    gridLines,
    cellPad,
    colSpan,
    maxBodyHeight = "65vh",
    sort,
    cycleSort,
    filters,
    setColumnFilter,
    funnelOptionsFor,
    selectable,
    selected,
    setSelected,
    isRowSelectable,
    allSelected,
    someSelected,
    toggleAll,
    renderExpanded,
    expanded,
    setExpanded,
    onRowClick,
    rowClassName,
    page,
    totalPages,
    onPageChange,
    total,
    pageSize
  } = props;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "hidden md:block rounded-lg border border-border overflow-hidden", children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "overflow-auto", style: maxBodyHeight ? { maxHeight: maxBodyHeight } : void 0, children: /* @__PURE__ */ jsxRuntime.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntime.jsx("thead", { className: "sticky top-0 z-10 bg-muted", children: /* @__PURE__ */ jsxRuntime.jsxs("tr", { className: cx2("border-b border-border bg-muted/40", gridLines === "both" && "divide-x divide-border/50"), children: [
        selectable && /* @__PURE__ */ jsxRuntime.jsx("th", { className: cx2(cellPad, "w-10"), children: /* @__PURE__ */ jsxRuntime.jsx(
          Checkbox,
          {
            checked: allSelected,
            indeterminate: !allSelected && someSelected,
            onChange: toggleAll,
            "aria-label": "Select all rows"
          }
        ) }),
        renderExpanded && /* @__PURE__ */ jsxRuntime.jsx("th", { className: cx2(cellPad, "w-8") }),
        visibleColumns.map((col) => /* @__PURE__ */ jsxRuntime.jsx(
          "th",
          {
            className: cx2(
              cellPad,
              "font-medium text-muted-foreground",
              ALIGN[col.align ?? "left"],
              col.hideBelow && HIDE[col.hideBelow],
              col.headerClassName
            ),
            children: /* @__PURE__ */ jsxRuntime.jsxs("span", { className: cx2("inline-flex items-start gap-1", col.align === "right" && "flex-row-reverse"), children: [
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "whitespace-normal", children: col.header }),
              col.sortable && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "shrink-0", children: /* @__PURE__ */ jsxRuntime.jsx(SortButton, { dir: sort?.key === col.key ? sort.dir : null, onCycle: () => cycleSort(col.key) }) }),
              col.filterable && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "shrink-0", children: /* @__PURE__ */ jsxRuntime.jsx(
                FunnelFilter,
                {
                  options: funnelOptionsFor(col),
                  state: filters[col.key],
                  onChange: (st) => setColumnFilter(col.key, st)
                }
              ) })
            ] })
          },
          col.key
        ))
      ] }) }),
      /* @__PURE__ */ jsxRuntime.jsx("tbody", { className: "divide-y divide-border/70", children: loading ? loadingRows ? Array.from({ length: loadingRows }).map((_, i) => /* @__PURE__ */ jsxRuntime.jsxs("tr", { className: gridLines === "both" ? "divide-x divide-border/50" : void 0, children: [
        selectable && /* @__PURE__ */ jsxRuntime.jsx("td", { className: cellPad }),
        renderExpanded && /* @__PURE__ */ jsxRuntime.jsx("td", { className: cellPad }),
        visibleColumns.map((col, ci) => /* @__PURE__ */ jsxRuntime.jsx("td", { className: cellPad, children: /* @__PURE__ */ jsxRuntime.jsx(SkeletonBar, { widthClass: SKELETON_WIDTHS[(i + ci) % SKELETON_WIDTHS.length] }) }, col.key))
      ] }, `skeleton-${i}`)) : /* @__PURE__ */ jsxRuntime.jsx("tr", { children: /* @__PURE__ */ jsxRuntime.jsx("td", { colSpan, className: "px-6 py-12 text-center text-muted-foreground", children: "Loading\u2026" }) }) : error ? /* @__PURE__ */ jsxRuntime.jsx("tr", { children: /* @__PURE__ */ jsxRuntime.jsxs("td", { colSpan, className: "px-6 py-12 text-center", children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.AlertTriangle, { className: "h-10 w-10 mx-auto text-destructive/60 mb-3" }),
        /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-muted-foreground", children: "Couldn't load data" }),
        onRetry && /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onClick: onRetry,
            className: "mt-3 rounded-lg border border-input px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors",
            children: "Retry"
          }
        )
      ] }) }) : processedRows.length === 0 ? /* @__PURE__ */ jsxRuntime.jsx("tr", { children: /* @__PURE__ */ jsxRuntime.jsx("td", { colSpan, className: "px-6 py-12 text-center", children: props.emptyState ?? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Inbox, { className: "h-10 w-10 mx-auto text-muted-foreground/50 mb-3" }),
        /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-muted-foreground", children: props.emptyText ?? "No records found" })
      ] }) }) }) : processedRows.map((row, i) => {
        const key = rowKey(row);
        const isExpanded = expanded.has(key);
        const canSelect = isRowSelectable?.(row) ?? true;
        return /* @__PURE__ */ jsxRuntime.jsxs(FragmentRow, { children: [
          /* @__PURE__ */ jsxRuntime.jsxs(
            "tr",
            {
              className: cx2(
                "hover:bg-accent/30 transition-colors",
                gridLines === "both" && "divide-x divide-border/50",
                selected.has(key) && "bg-primary/5",
                onRowClick && "cursor-pointer",
                rowClassName?.(row)
              ),
              onClick: onRowClick ? () => onRowClick(row) : void 0,
              children: [
                selectable && /* @__PURE__ */ jsxRuntime.jsx("td", { className: cellPad, children: canSelect && /* @__PURE__ */ jsxRuntime.jsx(
                  Checkbox,
                  {
                    checked: selected.has(key),
                    onChange: () => {
                      const next = new Set(selected);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      setSelected(next);
                    }
                  }
                ) }),
                renderExpanded && /* @__PURE__ */ jsxRuntime.jsx("td", { className: cellPad, children: /* @__PURE__ */ jsxRuntime.jsx(
                  "button",
                  {
                    type: "button",
                    "aria-label": isExpanded ? "Collapse row" : "Expand row",
                    onClick: (e) => {
                      e.stopPropagation();
                      const next = new Set(expanded);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      setExpanded(next);
                    },
                    className: "p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors",
                    children: isExpanded ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronDown, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronRight, { className: "h-4 w-4" })
                  }
                ) }),
                visibleColumns.map((col) => /* @__PURE__ */ jsxRuntime.jsx(
                  "td",
                  {
                    className: cx2(
                      cellPad,
                      ALIGN[col.align ?? "left"],
                      col.hideBelow && HIDE[col.hideBelow],
                      col.cellClassName
                    ),
                    children: col.render ? col.render(row, i) : cellText(accessorOf(col)(row)) || "\u2014"
                  },
                  col.key
                ))
              ]
            }
          ),
          isExpanded && renderExpanded && /* @__PURE__ */ jsxRuntime.jsx("tr", { className: "bg-muted/20", children: /* @__PURE__ */ jsxRuntime.jsx("td", { colSpan, className: "px-6 py-3", children: renderExpanded(row) }) })
        ] }, key);
      }) })
    ] }) }),
    page != null && totalPages != null && onPageChange && !loading && processedRows.length > 0 && /* @__PURE__ */ jsxRuntime.jsx(
      TableFooter,
      {
        page,
        totalPages,
        onPageChange,
        total,
        pageSize,
        shownCount: processedRows.length
      }
    )
  ] });
}
function DataTableMobile(props) {
  const {
    visibleColumns,
    processedRows,
    rowKey,
    accessorOf,
    loading,
    loadingRows,
    error,
    onRetry,
    selectable,
    selected,
    setSelected,
    isRowSelectable,
    renderExpanded,
    expanded,
    setExpanded,
    onRowClick,
    rowClassName,
    page,
    totalPages,
    onPageChange,
    total,
    pageSize
  } = props;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "md:hidden rounded-lg border border-border", children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "divide-y divide-border", children: loading ? loadingRows ? Array.from({ length: loadingRows }).map((_, i) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "p-4 space-y-2", children: [
      /* @__PURE__ */ jsxRuntime.jsx(SkeletonBar, { widthClass: "w-2/3" }),
      /* @__PURE__ */ jsxRuntime.jsx(SkeletonBar, { widthClass: "w-1/2" })
    ] }, `skeleton-${i}`)) : /* @__PURE__ */ jsxRuntime.jsx("div", { className: "px-6 py-12 text-center text-muted-foreground", children: "Loading\u2026" }) : error ? /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "px-6 py-12 text-center", children: [
      /* @__PURE__ */ jsxRuntime.jsx(lucideReact.AlertTriangle, { className: "h-10 w-10 mx-auto text-destructive/60 mb-3" }),
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-muted-foreground", children: "Couldn't load data" }),
      onRetry && /* @__PURE__ */ jsxRuntime.jsx(
        "button",
        {
          type: "button",
          onClick: onRetry,
          className: "mt-3 rounded-lg border border-input px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors",
          children: "Retry"
        }
      )
    ] }) : processedRows.length === 0 ? /* @__PURE__ */ jsxRuntime.jsx("div", { className: "px-6 py-12 text-center", children: props.emptyState ?? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Inbox, { className: "h-10 w-10 mx-auto text-muted-foreground/50 mb-3" }),
      /* @__PURE__ */ jsxRuntime.jsx("p", { className: "text-muted-foreground", children: props.emptyText ?? "No records found" })
    ] }) }) : processedRows.map((row, i) => {
      const key = rowKey(row);
      const isExpanded = expanded.has(key);
      const canSelect = isRowSelectable?.(row) ?? true;
      const primaryCol = visibleColumns.find((c) => c.primary);
      const actionCols = visibleColumns.filter((c) => c.mobileAction);
      const bodyCols = visibleColumns.filter((c) => !c.primary && !c.mobileAction && !c.mobileHidden);
      return /* @__PURE__ */ jsxRuntime.jsxs(
        "div",
        {
          className: cx2(
            "p-4 active:bg-accent/40 transition-colors",
            (onRowClick || renderExpanded) && "cursor-pointer",
            selected.has(key) && "bg-primary/5",
            rowClassName?.(row)
          ),
          onClick: onRowClick ? () => onRowClick(row) : renderExpanded ? () => {
            const next = new Set(expanded);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            setExpanded(next);
          } : void 0,
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-start gap-3", children: [
              selectable && canSelect && /* @__PURE__ */ jsxRuntime.jsx("div", { onClick: (e) => e.stopPropagation(), className: "pt-0.5 shrink-0", children: /* @__PURE__ */ jsxRuntime.jsx(
                Checkbox,
                {
                  checked: selected.has(key),
                  onChange: () => {
                    const next = new Set(selected);
                    if (next.has(key)) next.delete(key);
                    else next.add(key);
                    setSelected(next);
                  }
                }
              ) }),
              /* @__PURE__ */ jsxRuntime.jsx("div", { className: "min-w-0 flex-1 basis-32", children: primaryCol && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "font-semibold text-foreground break-words", children: primaryCol.render ? primaryCol.render(row, i) : cellText(accessorOf(primaryCol)(row)) || "\u2014" }) }),
              (actionCols.length > 0 || renderExpanded) && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "ml-auto flex max-w-full flex-wrap items-center justify-end gap-1", onClick: (e) => e.stopPropagation(), children: [
                actionCols.map((c) => /* @__PURE__ */ jsxRuntime.jsx("div", { children: c.render ? c.render(row, i) : cellText(accessorOf(c)(row)) }, c.key)),
                renderExpanded && /* @__PURE__ */ jsxRuntime.jsx(
                  "button",
                  {
                    type: "button",
                    "aria-label": isExpanded ? "Collapse row" : "Expand row",
                    onClick: () => {
                      const next = new Set(expanded);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      setExpanded(next);
                    },
                    className: "p-1 rounded text-muted-foreground hover:text-foreground transition-colors",
                    children: isExpanded ? /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronDown, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntime.jsx(lucideReact.ChevronRight, { className: "h-4 w-4" })
                  }
                )
              ] })
            ] }),
            bodyCols.length > 0 && /* @__PURE__ */ jsxRuntime.jsx("dl", { className: "mt-3 grid grid-cols-2 gap-x-4 gap-y-2", children: bodyCols.map((c) => /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntime.jsx("dt", { className: "text-[10px] font-semibold uppercase tracking-wide text-muted-foreground", children: c.mobileLabel ?? (typeof c.header === "string" ? c.header : c.key) }),
              /* @__PURE__ */ jsxRuntime.jsx("dd", { className: "text-sm text-foreground mt-0.5 break-words", children: c.render ? c.render(row, i) : cellText(accessorOf(c)(row)) || "\u2014" })
            ] }, c.key)) }),
            isExpanded && renderExpanded && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "mt-3 pt-3 border-t border-border/70", onClick: (e) => e.stopPropagation(), children: renderExpanded(row) })
          ]
        },
        key
      );
    }) }),
    page != null && totalPages != null && onPageChange && !loading && processedRows.length > 0 && /* @__PURE__ */ jsxRuntime.jsx(
      TableFooter,
      {
        page,
        totalPages,
        onPageChange,
        total,
        pageSize,
        shownCount: processedRows.length
      }
    )
  ] });
}

// src/components/data-table/export.ts
function exportRowsAsCsv(rows, columns, fileName) {
  const cols = columns.filter((c) => c.exportable !== false);
  const esc = (s) => /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  const headerText = (h) => typeof h === "string" || typeof h === "number" ? String(h) : "";
  const lines = [
    cols.map((c) => esc(headerText(c.header) || c.key)).join(","),
    ...rows.map(
      (row) => cols.map((c) => {
        const v = c.accessor ? c.accessor(row) : row[c.key];
        return esc(cellText(v));
      }).join(",")
    )
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function DataTable(props) {
  const {
    columns,
    rows,
    rowKey,
    loading,
    loadingRows,
    error,
    onRetry,
    selectable,
    isRowSelectable,
    bulkActions = [],
    renderExpanded,
    storageKey,
    gridLines = "both",
    dense,
    pageSizeOptions = [1, 5, 10, 25, 50, 100, 500],
    maxBodyHeight = "65vh"
  } = props;
  const [internalSort, setInternalSort] = react.useState(props.defaultSort ?? null);
  const sort = props.sort !== void 0 ? props.sort : internalSort;
  const setSort = react.useCallback(
    (s) => {
      if (props.onSortChange) props.onSortChange(s);
      else setInternalSort(s);
    },
    [props.onSortChange]
  );
  const [internalFilters, setInternalFilters] = react.useState({});
  const filters = props.filters !== void 0 ? props.filters : internalFilters;
  const setColumnFilter = react.useCallback(
    (key, state) => {
      const next = { ...filters };
      if (state) next[key] = state;
      else delete next[key];
      if (props.onFiltersChange) props.onFiltersChange(next);
      else setInternalFilters(next);
    },
    [filters, props.onFiltersChange]
  );
  const [internalSelected, setInternalSelected] = react.useState(/* @__PURE__ */ new Set());
  const selected = props.selected ?? internalSelected;
  const setSelected = react.useCallback(
    (s) => {
      if (props.onSelectedChange) props.onSelectedChange(s);
      else setInternalSelected(s);
    },
    [props.onSelectedChange]
  );
  const [hiddenCols, setHiddenCols] = react.useState(() => loadHiddenColumns(storageKey, columns.map((c) => ({ key: c.key, label: cellText(c.header) || c.key, defaultHidden: c.defaultHidden }))));
  const visibleColumns = columns.filter((c) => !hiddenCols.has(c.key));
  const [expanded, setExpanded] = react.useState(/* @__PURE__ */ new Set());
  const accessorOf = react.useCallback(
    (col) => col.accessor ?? ((row) => row[col.key]),
    []
  );
  const processedRows = react.useMemo(() => {
    let out = rows;
    if (!props.onFiltersChange) {
      const active = Object.entries(filters).filter(([, st]) => st && ((st.values?.length ?? 0) > 0 || st.query?.trim()));
      if (active.length > 0) {
        out = out.filter(
          (row) => active.every(([key, st]) => {
            const col = columns.find((c) => c.key === key);
            if (!col) return true;
            const text = cellText(accessorOf(col)(row));
            if (st.values?.length && !st.values.includes(text)) return false;
            if (st.query?.trim() && !text.toLowerCase().includes(st.query.trim().toLowerCase())) return false;
            return true;
          })
        );
      }
    }
    if (!props.onSortChange && sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col) {
        const acc = accessorOf(col);
        out = [...out].sort((a, b) => (sort.dir === "asc" ? 1 : -1) * compareValues(acc(a), acc(b)));
      }
    }
    return out;
  }, [rows, filters, sort, columns, props.onFiltersChange, props.onSortChange, accessorOf]);
  const selectableRows = react.useMemo(
    () => selectable ? processedRows.filter((r) => isRowSelectable?.(r) ?? true) : [],
    [processedRows, selectable, isRowSelectable]
  );
  const selectableKeys = selectableRows.map(rowKey);
  const allSelected = selectableKeys.length > 0 && selectableKeys.every((k) => selected.has(k));
  const someSelected = selectableKeys.some((k) => selected.has(k));
  function toggleAll() {
    const next = new Set(selected);
    if (allSelected) selectableKeys.forEach((k) => next.delete(k));
    else selectableKeys.forEach((k) => next.add(k));
    setSelected(next);
  }
  function cycleSort(key) {
    if (sort?.key !== key) setSort({ key, dir: "asc" });
    else if (sort.dir === "asc") setSort({ key, dir: "desc" });
    else setSort(null);
  }
  function funnelOptionsFor(col) {
    if (col.filterOptions) return col.filterOptions;
    const acc = accessorOf(col);
    const seen = /* @__PURE__ */ new Set();
    for (const row of rows) seen.add(cellText(acc(row)));
    return [...seen].sort().map((v) => ({ value: v }));
  }
  async function handleExportCsv() {
    const data = props.onExportAll ? await props.onExportAll() : processedRows;
    exportRowsAsCsv(data, visibleColumns, props.exportFileName ?? "export");
  }
  const colSpan = visibleColumns.length + (selectable ? 1 : 0) + (renderExpanded ? 1 : 0);
  const cellPad = dense ? "px-4 py-2.5" : "px-4 py-3";
  const showToolbar = props.onPageSizeChange || props.toolbar || props.toolbarActions || props.showExportCsv || props.onPrint || storageKey;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx2("space-y-3", props.className), children: [
    showToolbar && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
      props.onPageSizeChange && /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
        "Show",
        /* @__PURE__ */ jsxRuntime.jsx(
          "select",
          {
            value: props.pageSize,
            onChange: (e) => props.onPageSizeChange?.(Number(e.target.value)),
            className: "rounded-md border border-input bg-background px-2 py-1.5 text-xs focus:ring-1 focus:ring-ring focus:outline-none",
            children: pageSizeOptions.map((n) => /* @__PURE__ */ jsxRuntime.jsx("option", { value: n, children: n }, n))
          }
        ),
        "entries"
      ] }),
      props.toolbar,
      /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "ml-auto flex items-center gap-2", children: [
        props.showExportCsv && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            onClick: () => void handleExportCsv(),
            className: "inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(lucideReact.FileDown, { className: "h-3.5 w-3.5" }),
              " Export CSV"
            ]
          }
        ),
        props.onPrint && /* @__PURE__ */ jsxRuntime.jsxs(
          "button",
          {
            type: "button",
            onClick: props.onPrint,
            className: "inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Printer, { className: "h-3.5 w-3.5" }),
              " Print"
            ]
          }
        ),
        props.toolbarActions,
        storageKey && /* @__PURE__ */ jsxRuntime.jsx(
          ColumnVisibilityButton,
          {
            columns: columns.map((c) => ({ key: c.key, label: cellText(c.header) || c.key, defaultHidden: c.defaultHidden })),
            hidden: hiddenCols,
            onChange: setHiddenCols,
            storageKey
          }
        )
      ] })
    ] }),
    selectable && bulkActions.length > 0 && /* @__PURE__ */ jsxRuntime.jsx(BulkActionBar, { selectedKeys: [...selected], actions: bulkActions, onClear: () => setSelected(/* @__PURE__ */ new Set()) }),
    /* @__PURE__ */ jsxRuntime.jsx(
      DataTableDesktop,
      {
        visibleColumns,
        processedRows,
        rowKey,
        accessorOf,
        loading,
        loadingRows,
        error,
        onRetry,
        emptyState: props.emptyState,
        emptyText: props.emptyText,
        gridLines,
        cellPad,
        colSpan,
        maxBodyHeight,
        sort,
        cycleSort,
        filters,
        setColumnFilter,
        funnelOptionsFor,
        selectable,
        selected,
        setSelected,
        isRowSelectable,
        allSelected,
        someSelected,
        toggleAll,
        renderExpanded,
        expanded,
        setExpanded,
        onRowClick: props.onRowClick,
        rowClassName: props.rowClassName,
        page: props.page,
        totalPages: props.totalPages,
        onPageChange: props.onPageChange,
        total: props.total,
        pageSize: props.pageSize
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsx(
      DataTableMobile,
      {
        visibleColumns,
        processedRows,
        rowKey,
        accessorOf,
        loading,
        loadingRows,
        error,
        onRetry,
        emptyState: props.emptyState,
        emptyText: props.emptyText,
        selectable,
        selected,
        setSelected,
        isRowSelectable,
        renderExpanded,
        expanded,
        setExpanded,
        onRowClick: props.onRowClick,
        rowClassName: props.rowClassName,
        page: props.page,
        totalPages: props.totalPages,
        onPageChange: props.onPageChange,
        total: props.total,
        pageSize: props.pageSize
      }
    )
  ] });
}

// src/components/legal/consent-store.ts
var CONSENT_COOKIE = "cv_cookie_consent";
var CONSENT_CHANGED_EVENT = "cv:cookie-consent";
var OPEN_SETTINGS_EVENT = "cv:open-cookie-settings";
var ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
var PLATFORM_DOMAIN = "codevertexafrica.com";
var NO_OPTIONAL_CONSENT = { functional: false, analytics: false };
function parse(raw) {
  if (!raw) return null;
  if (raw === "accepted") return { functional: true, analytics: true };
  if (raw === "declined") return { ...NO_OPTIONAL_CONSENT };
  if (!raw.startsWith("v1:")) return null;
  const state = { ...NO_OPTIONAL_CONSENT };
  for (const pair of raw.slice(3).split(",")) {
    const [key, value] = pair.split("=");
    if (key === "functional" || key === "analytics") state[key] = value === "1";
  }
  return state;
}
function serialise(state) {
  return `v1:functional=${state.functional ? 1 : 0},analytics=${state.analytics ? 1 : 0}`;
}
function consentCookieDomain(hostname) {
  return hostname === PLATFORM_DOMAIN || hostname.endsWith(`.${PLATFORM_DOMAIN}`) ? `.${PLATFORM_DOMAIN}` : void 0;
}
function readCookieConsent() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  return parse(match ? decodeURIComponent(match[1]) : null);
}
function writeCookieConsent(state) {
  if (typeof document === "undefined") return;
  const domain = consentCookieDomain(window.location.hostname);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(serialise(state))}; path=/; max-age=${ONE_YEAR_SECONDS}; SameSite=Lax` + (domain ? `; domain=${domain}` : "") + secure;
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: state }));
}
function openCookieSettings() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

// src/components/legal/legal-urls.ts
var DEFAULT_LEGAL_BASE_URL = "https://accounts.codevertexafrica.com";
var DEFAULT_DATA_DELETION_URL = "https://marketflow.codevertexafrica.com/data-deletion";
function resolveLegalBaseUrl(baseUrl) {
  const fromEnv = typeof process !== "undefined" ? process.env?.NEXT_PUBLIC_LEGAL_BASE_URL : void 0;
  return (baseUrl || fromEnv || DEFAULT_LEGAL_BASE_URL).replace(/\/+$/, "");
}
function legalUrls(baseUrl, options = {}) {
  const base = resolveLegalBaseUrl(baseUrl);
  const deletionFromEnv = typeof process !== "undefined" ? process.env?.NEXT_PUBLIC_DATA_DELETION_URL : void 0;
  return {
    privacy: `${base}/privacy`,
    terms: `${base}/terms-of-service`,
    cookies: `${base}/cookies`,
    refunds: `${base}/refund-policy`,
    dataRequests: `${base}/data-requests`,
    dataDeletion: options.dataDeletionUrl || deletionFromEnv || DEFAULT_DATA_DELETION_URL,
    autopilotTerms: `${base}/legal/marketflow-autopublish-terms`
  };
}
var PLATFORM_LEGAL_ENTITY = {
  name: "Codevertex Africa Limited",
  address: "Pioneer House, Kisumu, Kenya",
  email: "info@codevertexafrica.com"
};
var CATEGORIES = [
  {
    key: "functional",
    label: "Functional",
    description: "Chat widgets and embedded help that remember you between visits."
  },
  {
    key: "analytics",
    label: "Analytics",
    description: "Anonymous usage statistics that help us improve the product."
  }
];
function CookieNotice({ legalBaseUrl, offsetClassName = "bottom-0", className = "" }) {
  const [open, setOpen] = react.useState(false);
  const [customising, setCustomising] = react.useState(false);
  const [draft, setDraft] = react.useState(NO_OPTIONAL_CONSENT);
  const titleId = react.useId();
  const urls = legalUrls(legalBaseUrl);
  react.useEffect(() => {
    if (readCookieConsent() === null) setOpen(true);
    function reopen() {
      setDraft(readCookieConsent() ?? NO_OPTIONAL_CONSENT);
      setCustomising(true);
      setOpen(true);
    }
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);
  if (!open) return null;
  function save(state) {
    writeCookieConsent(state);
    setOpen(false);
    setCustomising(false);
  }
  const buttonClass = "flex-1 sm:flex-none min-h-10 px-4 rounded-lg text-sm font-semibold border border-border bg-background text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors";
  return /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      role: "dialog",
      "aria-modal": "false",
      "aria-labelledby": titleId,
      className: `fixed inset-x-0 z-[60] p-3 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${offsetClassName} ${className}`,
      children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "mx-auto max-w-3xl rounded-2xl border border-border bg-card text-card-foreground shadow-2xl p-4 sm:p-5", children: [
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntime.jsx(lucideReact.Cookie, { className: "h-4 w-4", "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntime.jsx("p", { id: titleId, className: "text-sm font-semibold text-foreground", children: "Cookies on this site" }),
            /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "mt-1 text-sm text-muted-foreground", children: [
              "We use strictly necessary cookies to sign you in and keep the app secure. Optional cookies are off unless you turn them on. Read the",
              " ",
              /* @__PURE__ */ jsxRuntime.jsx("a", { href: urls.cookies, className: "underline underline-offset-2 hover:text-primary", target: "_blank", rel: "noopener noreferrer", children: "Cookie Policy" }),
              " ",
              "and",
              " ",
              /* @__PURE__ */ jsxRuntime.jsx("a", { href: urls.privacy, className: "underline underline-offset-2 hover:text-primary", target: "_blank", rel: "noopener noreferrer", children: "Privacy Policy" }),
              "."
            ] })
          ] })
        ] }),
        customising && /* @__PURE__ */ jsxRuntime.jsxs("fieldset", { className: "mt-4 space-y-2", children: [
          /* @__PURE__ */ jsxRuntime.jsx("legend", { className: "sr-only", children: "Optional cookie categories" }),
          /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-start gap-3 rounded-xl border border-border p-3 opacity-80", children: [
            /* @__PURE__ */ jsxRuntime.jsx("input", { type: "checkbox", checked: true, disabled: true, className: "mt-0.5 h-4 w-4 accent-primary" }),
            /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-sm", children: [
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "font-semibold text-foreground", children: "Strictly necessary" }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block text-muted-foreground", children: "Sign-in, security and your theme. Always on." })
            ] })
          ] }),
          CATEGORIES.map((c) => /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "flex items-start gap-3 rounded-xl border border-border p-3 cursor-pointer hover:bg-muted/50", children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              "input",
              {
                type: "checkbox",
                checked: draft[c.key],
                onChange: (e) => setDraft((d) => ({ ...d, [c.key]: e.target.checked })),
                className: "mt-0.5 h-4 w-4 accent-primary"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "text-sm", children: [
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "font-semibold text-foreground", children: c.label }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block text-muted-foreground", children: c.description })
            ] })
          ] }, c.key))
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "mt-4 flex flex-wrap gap-2 sm:justify-end", children: [
          customising ? /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: buttonClass, onClick: () => save(draft), children: "Save choices" }) : /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: buttonClass, onClick: () => setCustomising(true), children: "Customise" }),
          /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: buttonClass, onClick: () => save(NO_OPTIONAL_CONSENT), children: "Reject optional" }),
          /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", className: buttonClass, onClick: () => save({ functional: true, analytics: true }), children: "Accept all" })
        ] })
      ] })
    }
  );
}
function LegalLinks({
  legalBaseUrl,
  layout = "row",
  showEntity = true,
  entity = PLATFORM_LEGAL_ENTITY,
  showDataDeletion = false,
  dataDeletionUrl,
  showAutopilotTerms = false,
  className = ""
}) {
  const urls = legalUrls(legalBaseUrl, { dataDeletionUrl });
  const links = [
    { label: "Privacy", href: urls.privacy },
    { label: "Terms", href: urls.terms },
    { label: "Cookies", href: urls.cookies },
    { label: "Refunds", href: urls.refunds },
    { label: "Your data", href: urls.dataRequests }
  ];
  if (showDataDeletion) links.push({ label: "Data deletion", href: urls.dataDeletion });
  if (showAutopilotTerms) links.push({ label: "Autopilot terms", href: urls.autopilotTerms });
  const linkClass = "rounded hover:text-foreground hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: `text-xs text-muted-foreground ${className}`, children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
      "nav",
      {
        "aria-label": "Legal",
        className: layout === "row" ? "flex flex-wrap items-center gap-x-4 gap-y-1.5" : "flex flex-col gap-1.5",
        children: [
          links.map((l) => /* @__PURE__ */ jsxRuntime.jsx("a", { href: l.href, target: "_blank", rel: "noopener noreferrer", className: linkClass, children: l.label }, l.label)),
          /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", onClick: openCookieSettings, className: `text-left ${linkClass}`, children: "Cookie settings" })
        ]
      }
    ),
    showEntity && /* @__PURE__ */ jsxRuntime.jsxs("p", { className: "mt-2", children: [
      entity.name,
      ", ",
      entity.address,
      ".",
      entity.registration ? ` ${entity.registration}.` : "",
      " ",
      /* @__PURE__ */ jsxRuntime.jsx("a", { href: `mailto:${entity.email}`, className: linkClass, children: entity.email })
    ] })
  ] });
}
function subscribe(onChange) {
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
}
var lastRaw;
var lastState = null;
function snapshot() {
  const raw = typeof document === "undefined" ? "" : document.cookie;
  if (raw !== lastRaw) {
    lastRaw = raw;
    const next = readCookieConsent();
    const same = next !== null && lastState !== null && next.functional === lastState.functional && next.analytics === lastState.analytics;
    if (!same) lastState = next;
  }
  return lastState;
}
function useCookieConsentState() {
  return react.useSyncExternalStore(subscribe, snapshot, () => null);
}
function useCookieConsent(category) {
  const state = useCookieConsentState();
  return state?.[category] === true;
}

// src/components/media/image-delivery.ts
var MEDIA_IMAGE_WIDTHS = [64, 128, 256, 512, 1024, 1600];
var ZONE = /(^|\.)codevertexafrica\.com$/i;
var SKIP_EXT = /\.(svg|gif)$/i;
var SIGNED_QUERY = /[?&](x-amz-signature|x-amz-credential|signature|token)=/i;
var DEFAULT_QUALITY = 75;
function transformsEnabled() {
  try {
    return (process.env.NEXT_PUBLIC_IMAGE_TRANSFORMS ?? "").toLowerCase() !== "off";
  } catch {
    return true;
  }
}
function snapImageWidth(width) {
  for (const w of MEDIA_IMAGE_WIDTHS) {
    if (width <= w) return w;
  }
  return MEDIA_IMAGE_WIDTHS[MEDIA_IMAGE_WIDTHS.length - 1];
}
function parse2(src) {
  if (!src || !/^https:\/\//i.test(src)) return null;
  try {
    return new URL(src);
  } catch {
    return null;
  }
}
function isTransformableImage(src) {
  if (!transformsEnabled()) return false;
  const u = parse2(src);
  if (!u || !ZONE.test(u.hostname)) return false;
  if (u.pathname.startsWith("/cdn-cgi/")) return false;
  if (SKIP_EXT.test(u.pathname)) return false;
  if (SIGNED_QUERY.test(u.search)) return false;
  return u.hostname.toLowerCase().startsWith("media.") || u.pathname.startsWith("/media/");
}
function transformImageUrl(src, width, opts = {}) {
  if (!isTransformableImage(src)) return src;
  const u = new URL(src);
  const w = snapImageWidth(width);
  const q = Math.min(100, Math.max(1, Math.round(opts.quality ?? DEFAULT_QUALITY)));
  const parts = [`width=${w}`, `quality=${q}`, "format=auto", `fit=${opts.fit ?? "scale-down"}`];
  if (opts.fit === "cover" && opts.aspect && opts.aspect > 0) {
    parts.push(`height=${Math.round(w * opts.aspect)}`);
  }
  parts.push("onerror=redirect");
  return `${u.origin}/cdn-cgi/image/${parts.join(",")}${u.pathname}${u.search}`;
}
function imageSrcSet(src, maxWidth = 1024, opts = {}) {
  if (!isTransformableImage(src)) return void 0;
  const cap = snapImageWidth(maxWidth);
  return MEDIA_IMAGE_WIDTHS.filter((w) => w <= cap).map((w) => `${transformImageUrl(src, w, opts)} ${w}w`).join(", ");
}
function mediaImageLoader({ src, width, quality }) {
  return transformImageUrl(src, width, { quality });
}
function mediaImageLoaderFor(src) {
  return isTransformableImage(src) ? mediaImageLoader : void 0;
}
function MediaImage({
  src,
  displayWidth = 256,
  fallbackSrc,
  quality,
  fit,
  aspect,
  sizes,
  loading = "lazy",
  decoding = "async",
  alt = "",
  onError,
  ...rest
}) {
  const [stage, setStage] = react.useState(0);
  react.useEffect(() => setStage(0), [src]);
  const original = src || "";
  const opts = { quality, fit, aspect };
  let current;
  let srcSet;
  if (original && stage === 0) {
    current = transformImageUrl(original, displayWidth, opts);
    srcSet = imageSrcSet(original, displayWidth * 2, opts);
  } else if (original && stage === 1) {
    current = original;
  } else {
    current = fallbackSrc;
  }
  if (!current) return null;
  return /* @__PURE__ */ jsxRuntime.jsx(
    "img",
    {
      ...rest,
      alt,
      src: current,
      srcSet,
      sizes: srcSet ? sizes ?? `${displayWidth}px` : sizes,
      loading,
      decoding,
      onError: (e) => {
        onError?.(e);
        setStage((s) => {
          if (s === 0) return current === original ? 2 : 1;
          return 2;
        });
      }
    }
  );
}

// src/components/format/timezone.ts
var DEFAULT_TIME_ZONE = "Africa/Nairobi";
var validity = /* @__PURE__ */ new Map();
function isValidTimeZone(zone) {
  if (typeof zone !== "string" || zone.trim() === "") return false;
  const cached = validity.get(zone);
  if (cached !== void 0) return cached;
  let ok = true;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
  } catch {
    ok = false;
  }
  validity.set(zone, ok);
  return ok;
}
var NOT_A_PLACE = /^(etc\/)?(utc|gmt|uct|universal|zulu)$/i;
function resolveTimeZone(user, tenant) {
  for (const zone of [user?.profile?.timezone, user?.timezone]) {
    const trimmed = typeof zone === "string" ? zone.trim() : zone;
    if (isValidTimeZone(trimmed) && !NOT_A_PLACE.test(trimmed)) return trimmed;
  }
  const tenantZone = tenant?.timezone?.trim();
  return isValidTimeZone(tenantZone) ? tenantZone : DEFAULT_TIME_ZONE;
}
var STORE_KEY = /* @__PURE__ */ Symbol.for("@bengo-hub/shared-ui-lib/time-zone");
function store() {
  const g = globalThis;
  let s = g[STORE_KEY];
  if (!s) {
    s = { zone: DEFAULT_TIME_ZONE, listeners: /* @__PURE__ */ new Set() };
    g[STORE_KEY] = s;
  }
  return s;
}
function getActiveTimeZone() {
  return store().zone;
}
function setActiveTimeZone(zone) {
  const s = store();
  const next = isValidTimeZone(zone) ? zone : DEFAULT_TIME_ZONE;
  if (next !== s.zone) {
    s.zone = next;
    s.listeners.forEach((fn) => fn());
  }
  return next;
}
function getBusinessTimeZone() {
  return store().business ?? DEFAULT_TIME_ZONE;
}
function applyUserTimeZone(user, tenant) {
  store().business = resolveTimeZone(null, tenant);
  return setActiveTimeZone(resolveTimeZone(user, tenant));
}
function subscribeTimeZone(listener) {
  const s = store();
  s.listeners.add(listener);
  return () => {
    s.listeners.delete(listener);
  };
}
function toDate(value) {
  if (value == null || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
function isCalendarDay(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
var formatters = /* @__PURE__ */ new Map();
function formatter(locale, opts) {
  const key = `${locale}|${JSON.stringify(opts)}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, opts);
    formatters.set(key, f);
  }
  return f;
}
var DATE_PARTS = { day: "2-digit", month: "short", year: "numeric" };
var TIME_PARTS = { hour: "2-digit", minute: "2-digit", hour12: false };
var PART_KEYS = [
  "dateStyle",
  "timeStyle",
  "weekday",
  "era",
  "year",
  "month",
  "day",
  "dayPeriod",
  "hour",
  "minute",
  "second",
  "fractionalSecondDigits",
  "timeZoneName"
];
function format(value, timeZone, defaults, options = {}) {
  const { locale = "en-KE", fallback = "", ...intl } = options;
  const date = toDate(value);
  if (!date) return typeof value === "string" && value !== "" ? value : fallback;
  const zone = isCalendarDay(value) ? "UTC" : isValidTimeZone(timeZone) ? timeZone : getActiveTimeZone();
  const named = intl;
  const base = PART_KEYS.some((k) => named[k] !== void 0) ? {} : defaults;
  return formatter(locale, { ...base, ...intl, timeZone: zone }).format(date);
}
function formatDate(value, timeZone, options) {
  return format(value, timeZone, DATE_PARTS, options);
}
function formatDateTime(value, timeZone, options) {
  return format(value, timeZone, { ...DATE_PARTS, ...TIME_PARTS }, options);
}
function formatTime(value, timeZone, options) {
  return format(value, timeZone, TIME_PARTS, options);
}
var wallClockFormatters = /* @__PURE__ */ new Map();
function wallClockFormatter(zone) {
  let f = wallClockFormatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    wallClockFormatters.set(zone, f);
  }
  return f;
}
function toUserZone(date, timeZone) {
  if (Number.isNaN(date.getTime())) return date;
  const zone = isValidTimeZone(timeZone) ? timeZone : getActiveTimeZone();
  const get = {};
  for (const p of wallClockFormatter(zone).formatToParts(date)) {
    if (p.type !== "literal") get[p.type] = Number(p.value);
  }
  const out = new Date(get.year, get.month - 1, get.day, get.hour % 24, get.minute, get.second, date.getMilliseconds());
  out.setFullYear(get.year);
  return out;
}
function useUserTimeZone(user, tenant) {
  const active = react.useSyncExternalStore(subscribeTimeZone, getActiveTimeZone, () => DEFAULT_TIME_ZONE);
  if (user === void 0 && tenant === void 0) return active;
  return resolveTimeZone(user, tenant);
}
var DefaultLink = ({ href, className, children, ...rest }) => /* @__PURE__ */ jsxRuntime.jsx("a", { href, className, ...rest, children });
function MobileBottomNav({
  tabs,
  centerAction,
  onOpenMore,
  moreLabel = "More",
  LinkComponent = DefaultLink,
  className = ""
}) {
  const Link3 = LinkComponent;
  const hasCenter = !!centerAction;
  const colCount = tabs.length + (hasCenter ? 1 : 0) + (onOpenMore ? 1 : 0);
  return /* @__PURE__ */ jsxRuntime.jsx(
    "nav",
    {
      className: `lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] ${className}`,
      children: /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "grid items-end h-16", style: { gridTemplateColumns: `repeat(${Math.max(colCount, 1)}, minmax(0, 1fr))` }, children: [
        tabs.slice(0, Math.ceil(tabs.length / 2)).map((tab) => /* @__PURE__ */ jsxRuntime.jsx(NavTab, { tab, Link: Link3 }, tab.key)),
        hasCenter && centerAction && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "flex items-end justify-center", children: centerAction.href ? /* @__PURE__ */ jsxRuntime.jsx(
          Link3,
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
        tabs.slice(Math.ceil(tabs.length / 2)).map((tab) => /* @__PURE__ */ jsxRuntime.jsx(NavTab, { tab, Link: Link3 }, tab.key)),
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
function NavTab({ tab, Link: Link3 }) {
  const Icon = tab.icon;
  return /* @__PURE__ */ jsxRuntime.jsxs(
    Link3,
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
var DefaultLink2 = ({ href, children, ...rest }) => /* @__PURE__ */ jsxRuntime.jsx("a", { href, ...rest, children });
var FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";
function cx5(...parts) {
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
        className: cx5(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground",
          "transition-[transform,visibility,width] duration-300 ease-out motion-reduce:transition-none",
          "lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:max-w-none lg:translate-x-0 lg:visible",
          mobileOpen ? "translate-x-0 visible shadow-2xl lg:shadow-none" : "-translate-x-full invisible",
          rail ? "lg:w-[4.5rem]" : "lg:w-64",
          className
        ),
        children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx5("flex h-[4.5rem] shrink-0 items-center gap-2 border-b border-border px-4", rail && "lg:justify-center lg:px-2"), children: [
            /* @__PURE__ */ jsxRuntime.jsx(BrandBlock, { brand, rail, LinkComponent, onNavigate: closeDrawer }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                ref: closeButtonRef,
                type: "button",
                onClick: closeDrawer,
                "aria-label": labels.closeMenu,
                className: cx5("ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-accent-foreground lg:hidden", FOCUS_RING),
                children: /* @__PURE__ */ jsxRuntime.jsx(XIcon, { className: "h-5 w-5" })
              }
            )
          ] }),
          headerExtra && /* @__PURE__ */ jsxRuntime.jsx("div", { className: cx5("shrink-0 border-b border-border px-3 py-3", rail && "lg:hidden"), children: headerExtra }),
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
              className: cx5(
                "flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                rail && "justify-center px-0",
                FOCUS_RING
              ),
              children: [
                /* @__PURE__ */ jsxRuntime.jsx(ChevronsIcon, { className: cx5("h-4 w-4 shrink-0 transition-transform", rail && "rotate-180") }),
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
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx5("flex min-w-0 flex-1", rail && "lg:hidden"), children: /* @__PURE__ */ jsxRuntime.jsx(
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
  const wrapClass = cx5("flex min-w-0 flex-1 items-center gap-3 rounded-xl", rail && "lg:justify-center");
  if (brand.href) {
    return /* @__PURE__ */ jsxRuntime.jsx(LinkComponent, { href: brand.href, onClick: onNavigate, title: brand.name, "aria-label": brand.name, className: cx5(wrapClass, "min-h-11", FOCUS_RING), children: content });
  }
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: wrapClass, children: content });
}
function RoleBadge({ text, rail }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      className: cx5(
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
        className: cx5(
          "mb-1 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground",
          rail && "lg:hidden",
          FOCUS_RING
        ),
        children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "min-w-0 flex-1 truncate", children: group.label }),
          foldedBadge > 0 && /* @__PURE__ */ jsxRuntime.jsx(CountChip, { text: sidebarBadgeText(foldedBadge), onSolid: false }),
          /* @__PURE__ */ jsxRuntime.jsx(ChevronDownIcon, { className: cx5("h-3.5 w-3.5 shrink-0 transition-transform duration-200", open && "rotate-180") })
        ]
      }
    ) : /* @__PURE__ */ jsxRuntime.jsx(
      "p",
      {
        id: headingId,
        className: cx5("mb-1 flex min-h-8 items-center px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground", rail && "lg:hidden"),
        children: group.label
      }
    )),
    rail && index > 0 && /* @__PURE__ */ jsxRuntime.jsx("div", { className: "mx-2 mb-2 hidden border-t border-border lg:block", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntime.jsx(
      "ul",
      {
        id: listId,
        "aria-labelledby": group.label ? headingId : void 0,
        className: cx5("grid gap-1", !shown && (rail ? "hidden lg:grid" : "hidden")),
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
  const base = cx5(
    "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
    rail && "lg:justify-center lg:px-0",
    FOCUS_RING
  );
  const inner = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    Icon ? /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "h-[1.125rem] w-[1.125rem] shrink-0" }) : /* @__PURE__ */ jsxRuntime.jsx(DotIcon, { className: "h-[1.125rem] w-[1.125rem] shrink-0 opacity-60" }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx5("min-w-0 flex-1 truncate", rail && "lg:sr-only"), children: item.label }),
    item.soon && /* @__PURE__ */ jsxRuntime.jsx(
      "span",
      {
        className: cx5(
          "shrink-0 rounded-full border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground",
          rail && "lg:hidden"
        ),
        children: labels.soon
      }
    ),
    !item.soon && badge && /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx5("shrink-0", rail && "lg:hidden"), children: /* @__PURE__ */ jsxRuntime.jsx(CountChip, { text: badge, onSolid: solid }) }),
      rail && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "absolute right-2 top-2 hidden h-2 w-2 rounded-full bg-primary ring-2 ring-card lg:block", "aria-hidden": "true" })
    ] })
  ] });
  let node;
  if (item.soon) {
    node = /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-disabled": "true", title: `${title} (${labels.soon})`, className: cx5(base, "cursor-not-allowed font-medium text-muted-foreground/60"), children: inner });
  } else {
    const className = cx5(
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
      className: cx5(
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
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx5("shrink-0 border-t border-border p-3", rail && "lg:px-2"), children: [
    footerExtra && /* @__PURE__ */ jsxRuntime.jsx("div", { className: cx5("mb-3", rail && "lg:hidden"), children: footerExtra }),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx5("rounded-2xl border border-border bg-background/60 p-3 shadow-sm", rail && "lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"), children: [
      hasUser && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx5("flex items-center gap-3 px-1 pb-3", rail && "lg:justify-center lg:px-0"), title: user?.email || primary, children: [
        user?.avatarUrl && !avatarFailed ? /* @__PURE__ */ jsxRuntime.jsx("img", { src: user.avatarUrl, alt: "", onError: () => setAvatarFailed(true), className: "h-9 w-9 shrink-0 rounded-full object-cover" }) : /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", className: "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary", children: sidebarUserInitial(user) }),
        /* @__PURE__ */ jsxRuntime.jsxs("span", { className: cx5("min-w-0", rail && "lg:sr-only"), children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block text-xs text-muted-foreground", children: labels.signedInAs }),
          /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block truncate text-sm font-medium text-foreground", children: primary }),
          user?.subtitle && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "block truncate text-xs text-muted-foreground", children: user.subtitle })
        ] })
      ] }),
      (showTheme || onSignOut) && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: cx5("flex gap-2", rail && "lg:flex-col lg:items-center"), children: [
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
            className: cx5(
              "flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-muted px-3 text-sm font-medium text-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
              rail && "lg:w-11 lg:flex-none lg:px-0",
              FOCUS_RING
            ),
            children: [
              /* @__PURE__ */ jsxRuntime.jsx(LogOutIcon, { className: "h-4 w-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntime.jsx("span", { className: cx5(rail && "lg:sr-only"), children: labels.signOut })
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
      className: cx5("inline-flex h-11 w-11 items-center justify-center rounded-xl text-foreground hover:bg-accent lg:hidden", FOCUS_RING, className),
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

// src/components/signature/signature-image.ts
var SIGNATURE_MAX_SIDE = 1200;
var SIGNATURE_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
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

exports.AIRTEL_MONEY = AIRTEL_MONEY;
exports.AIRTEL_MONEY_MANUAL = AIRTEL_MONEY_MANUAL;
exports.AccountForm = AccountForm;
exports.AirtelMoneyLogo = AirtelMoneyLogo;
exports.AppSidebar = AppSidebar;
exports.AppSidebarMenuButton = AppSidebarMenuButton;
exports.BANK = BANK;
exports.BANK_TRANSFER = BANK_TRANSFER;
exports.BulkActionBar = BulkActionBar;
exports.CARD = CARD;
exports.CARD_MANUAL = CARD_MANUAL;
exports.CASH = CASH;
exports.CHEQUE = CHEQUE;
exports.CURRENCY_META = CURRENCY_META;
exports.CUSTOMER_ADVANCE = CUSTOMER_ADVANCE;
exports.CardMark = CardMark;
exports.CashMark = CashMark;
exports.Checkbox = Checkbox;
exports.ColumnVisibilityButton = ColumnVisibilityButton;
exports.CookieNotice = CookieNotice;
exports.CurrencyChangeConfirmModal = CurrencyChangeConfirmModal;
exports.DEFAULT_LADDER_BUDGETS = DEFAULT_LADDER_BUDGETS;
exports.DEFAULT_TIME_ZONE = DEFAULT_TIME_ZONE;
exports.DataTable = DataTable;
exports.EMPTY_ACCOUNT_FORM = EMPTY_ACCOUNT_FORM;
exports.FunnelFilter = FunnelFilter;
exports.ImagePreview = ImagePreview;
exports.LegalLinks = LegalLinks;
exports.MEDIA_IMAGE_WIDTHS = MEDIA_IMAGE_WIDTHS;
exports.MPESA_B2B = MPESA_B2B;
exports.MPESA_B2C = MPESA_B2C;
exports.MPESA_MANUAL = MPESA_MANUAL;
exports.MPESA_MANUAL_STEP = MPESA_MANUAL_STEP;
exports.MPESA_STK = MPESA_STK;
exports.MTN_MOMO = MTN_MOMO;
exports.MTN_MOMO_MANUAL = MTN_MOMO_MANUAL;
exports.MediaImage = MediaImage;
exports.MobileBottomNav = MobileBottomNav;
exports.MoneyInput = MoneyInput;
exports.MpesaLogo = MpesaLogo;
exports.MtnMomoLogo = MtnMomoLogo;
exports.OTHER_MANUAL = OTHER_MANUAL;
exports.OfflineBar = OfflineBar;
exports.OfflineSyncBanner = OfflineSyncBanner;
exports.PAYMENT_METHOD_LABELS = PAYMENT_METHOD_LABELS;
exports.PAYOUT_METHODS = PAYOUT_METHODS;
exports.PAYSTACK = PAYSTACK;
exports.PAY_SUPPLIER_METHODS = PAY_SUPPLIER_METHODS;
exports.PLATFORM_LEGAL_ENTITY = PLATFORM_LEGAL_ENTITY;
exports.PayHeroLogo = PayHeroLogo;
exports.PaymentLadder = PaymentLadder;
exports.PaystackLogo = PaystackLogo;
exports.PdfPreview = PdfPreview;
exports.PoweredByBadge = PoweredByBadge;
exports.PwaUpdater = PwaUpdater;
exports.RECEIVE_METHODS = RECEIVE_METHODS;
exports.RichText = RichText;
exports.RichTextEditor = RichTextEditor;
exports.SETTLE_CREDIT_SALE_METHODS = SETTLE_CREDIT_SALE_METHODS;
exports.SIGNATURE_API_PATHS = SIGNATURE_API_PATHS;
exports.SSOLoginModal = SSOLoginModal;
exports.STORE_CREDIT = STORE_CREDIT;
exports.SUPPORTED_CURRENCIES = SUPPORTED_CURRENCIES;
exports.SearchableCombobox = SearchableCombobox;
exports.SettlementModal = SettlementModal;
exports.SignatureApiError = SignatureApiError;
exports.SignaturePad = SignaturePad;
exports.SortButton = SortButton;
exports.SplitPayMark = SplitPayMark;
exports.SupplierForm = SupplierForm;
exports.SyncedConfirmation = SyncedConfirmation;
exports.TableFooter = TableFooter;
exports.TenantLogo = TenantLogo;
exports.ThemeToggleButton = ThemeToggleButton;
exports.TrackingIframeModal = TrackingIframeModal;
exports.TreasuryPaymentModal = TreasuryPaymentModal;
exports.applyUserTimeZone = applyUserTimeZone;
exports.createLadderRunner = createLadderRunner;
exports.decimalPlacesFor = decimalPlacesFor;
exports.deleteMySignature = deleteMySignature;
exports.exportRowsAsCsv = exportRowsAsCsv;
exports.fetchMySignatureImage = fetchMySignatureImage;
exports.fetchMySignatureMeta = fetchMySignatureMeta;
exports.formatCompactCurrency = formatCompactCurrency;
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
exports.formatDateTime = formatDateTime;
exports.formatMoneyInputValue = formatMoneyInputValue;
exports.formatMoneyText = formatMoneyText;
exports.formatTime = formatTime;
exports.getActiveTimeZone = getActiveTimeZone;
exports.getBusinessTimeZone = getBusinessTimeZone;
exports.getPaymentMethodLabel = getPaymentMethodLabel;
exports.imageFileToPngDataUrl = imageFileToPngDataUrl;
exports.imageSrcSet = imageSrcSet;
exports.isAccountFormValid = isAccountFormValid;
exports.isManualEntryStep = isManualEntryStep;
exports.isTransformableImage = isTransformableImage;
exports.isValidTimeZone = isValidTimeZone;
exports.ladderSteps = ladderSteps;
exports.legalUrls = legalUrls;
exports.mediaImageLoader = mediaImageLoader;
exports.mediaImageLoaderFor = mediaImageLoaderFor;
exports.normalizeCurrency = normalizeCurrency;
exports.normalizePaymentOptions = normalizePaymentOptions;
exports.openCookieSettings = openCookieSettings;
exports.parseMoneyInput = parseMoneyInput;
exports.paymentOptionsUrl = paymentOptionsUrl;
exports.pollDelayMs = pollDelayMs;
exports.registerServiceWorker = registerServiceWorker;
exports.resolveTimeZone = resolveTimeZone;
exports.roundMoney = roundMoney;
exports.saveMySignature = saveMySignature;
exports.serviceAppName = serviceAppName;
exports.serviceBrandingEntry = serviceBrandingEntry;
exports.serviceBrandingMap = serviceBrandingMap;
exports.serviceFullName = serviceFullName;
exports.serviceShortName = serviceShortName;
exports.setActiveTimeZone = setActiveTimeZone;
exports.showsManualStandalone = showsManualStandalone;
exports.snapImageWidth = snapImageWidth;
exports.subscribeTimeZone = subscribeTimeZone;
exports.tenantBrandWord = tenantBrandWord;
exports.toUserZone = toUserZone;
exports.transformImageUrl = transformImageUrl;
exports.usableSettlementMethods = usableSettlementMethods;
exports.useCookieConsent = useCookieConsent;
exports.useCookieConsentState = useCookieConsentState;
exports.useDocumentPreview = useDocumentPreview;
exports.useImagePreview = useImagePreview;
exports.useOfflineSync = useOfflineSync;
exports.useOnlineStatus = useOnlineStatus;
exports.usePaymentLadder = usePaymentLadder;
exports.usePaymentOptions = usePaymentOptions;
exports.useUserTimeZone = useUserTimeZone;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map
import * as React$1 from 'react';
import { ReactNode, CSSProperties } from 'react';
import * as react_jsx_runtime from 'react/jsx-runtime';

interface PaymentResult {
    intentId: string;
    amount: number;
    reference: string;
    channel: string;
}
interface TreasuryPaymentModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Treasury payment intent ID */
    paymentIntentId: string;
    /** Tenant slug for treasury-ui URL construction */
    tenantSlug: string;
    amount: number;
    currency?: string;
    description?: string;
    /** Restrict gateway options (e.g., exclude cash for pickup). Comma-separated gateway types. */
    allowedMethods?: string;
    /** Treasury-UI base URL. Falls back to NEXT_PUBLIC_TREASURY_UI_URL env var, then production default. */
    treasuryUiUrl?: string;
    /** Treasury API initiate URL for the payment intent. Required for Paystack/gateway payments. */
    initiateUrl?: string;
    /** Customer email — pre-fills the email on the payment page so the user doesn't have to enter it again. */
    customerEmail?: string;
    /** Reference ID (e.g. order UUID) passed to treasury-ui so it can auto-create an intent as fallback when initiate_url is missing. */
    referenceId?: string;
    /** Reference type (e.g. "order"). Paired with referenceId for intent auto-creation. */
    referenceType?: string;
    /** Payment modal timeout in ms. Default: 600000 (10 minutes). Set 0 to disable. */
    timeoutMs?: number;
    /** Called when payment succeeds — receives payment details from postMessage */
    onPaymentConfirmed?: (result: PaymentResult) => void;
    /** Called when payment fails */
    onPaymentFailed?: (error: string) => void;
}
declare function TreasuryPaymentModal({ open, onOpenChange, paymentIntentId, tenantSlug, amount, currency, description, allowedMethods, treasuryUiUrl, initiateUrl, customerEmail, referenceId, referenceType, timeoutMs, onPaymentConfirmed, onPaymentFailed, }: TreasuryPaymentModalProps): React$1.ReactPortal | null;

/**
 * The ONE settlement-method registry shared by every "receive/record/pay out" surface across
 * the fleet (treasury-ui customer AR, vendor AP, pos-ui credit-sale settlement). Extend here,
 * never fork a parallel list — a payment recorded via any of these surfaces should read the
 * same everywhere.
 */
interface SettlementMethod {
    value: string;
    label: string;
    /** Whether this method needs a reference (M-Pesa code, cheque no., bank ref) — non-cash. */
    requiresReference?: boolean;
    /** Offers a reference field that may be left blank, labelled with this text (e.g. "M-Pesa code"). */
    optionalReferenceLabel?: string;
}
declare const CASH: SettlementMethod;
declare const MPESA_STK: SettlementMethod;
declare const MPESA_MANUAL: SettlementMethod;
declare const MTN_MOMO_MANUAL: SettlementMethod;
declare const AIRTEL_MONEY_MANUAL: SettlementMethod;
declare const OTHER_MANUAL: SettlementMethod;
declare const BANK: SettlementMethod;
declare const CHEQUE: SettlementMethod;
declare const CARD: SettlementMethod;
declare const CARD_MANUAL: SettlementMethod;
declare const PAYSTACK: SettlementMethod;
declare const STORE_CREDIT: SettlementMethod;
declare const CUSTOMER_ADVANCE: SettlementMethod;
declare const MPESA_B2C: SettlementMethod;
declare const MPESA_B2B: SettlementMethod;
declare const MTN_MOMO: SettlementMethod;
declare const AIRTEL_MONEY: SettlementMethod;
declare const BANK_TRANSFER: SettlementMethod;
/** Every method the platform supports for RECEIVING money (customer/supplier repayment). */
declare const RECEIVE_METHODS: SettlementMethod[];
/** Real cash-out channels only — paying money OUT, never a book-entry method. */
declare const PAYOUT_METHODS: SettlementMethod[];
/** Paying a supplier — offline references + online dispatch methods. */
declare const PAY_SUPPLIER_METHODS: SettlementMethod[];
/** Settling a completed on-account (credit) sale at the till — recording money already
 *  collected offline, never a live STK push (that's a separate checkout-time tender). */
declare const SETTLE_CREDIT_SALE_METHODS: SettlementMethod[];
type SettlementMode = 'receive' | 'payout' | 'apply_to_debt' | 'pay_supplier' | 'record_refund';
interface SettlementSubmitInput {
    amount: number;
    method?: string;
    reference?: string;
    /** ISO 8601 timestamp of when the payment actually happened — defaults to "now" in the form,
     *  but editable so a payment collected earlier can be backdated instead of always stamping the
     *  moment it was entered into the system. */
    effectiveAt?: string;
    /** Only present when `allowOverpayment` is set AND the entered amount exceeds `amountValue`:
     *  'change' (default) means the excess is physical change handed back, nothing to record;
     *  'store_credit' means the caller should ask the backend to bank the excess as the
     *  customer's store credit instead. Absent entirely for a non-overpaid submission. */
    overpaymentAction?: 'change' | 'store_credit';
}
/** Value for an `<input type="datetime-local">` representing the current local time (minute precision). */
declare function nowDatetimeLocal(): string;
/** Converts an `<input type="datetime-local">` value (local time, no offset) to a UTC ISO string. */
declare function datetimeLocalToISO(value: string): string | undefined;
interface SettlementModalProps {
    open: boolean;
    mode: SettlementMode;
    title: string;
    /** e.g. the customer/supplier/invoice name shown in the summary strip. */
    subjectName: string;
    /** e.g. "Balance due" / "Available credit" / "Outstanding payable". */
    amountLabel: string;
    amountValue: number;
    currency?: string;
    defaultAmount?: number;
    /** Client-side cap (server remains authoritative) — omit to skip the check. */
    maxAmount?: number;
    /** When true, an amount typed above `amountValue` is allowed (instead of being blocked by
     *  `maxAmount`) and a "Give change" / "Add to store credit" choice is shown so the caller
     *  learns, via `onSubmit`'s `overpaymentAction`, what to do with the difference. Omit (or
     *  false) to leave every other surface's behavior byte-for-byte unchanged. */
    allowOverpayment?: boolean;
    /** Method list for this mode — pass one of the exported registries, or a custom subset. */
    methods: SettlementMethod[];
    /** Called on Confirm; throw/reject to show the error inline and keep the modal open. */
    onSubmit: (input: SettlementSubmitInput) => Promise<void>;
    onClose: () => void;
    isPending?: boolean;
    /** Extra fields rendered between the amount and method (e.g. a payout recipient phone). */
    extraFields?: React.ReactNode;
    /** Called with the selected method on open and whenever it changes, so a caller that renders a
     *  method-dependent field in `extraFields` (e.g. a "paid into account" picker defaulting from the
     *  tenant's per-method default account) can follow the selection. */
    onMethodChange?: (method: string) => void;
}
/**
 * The ONE settlement modal for every "receive payment / pay out / apply credit / pay supplier /
 * record refund" surface across treasury-ui and pos-ui — replaces the previously-duplicated
 * RecordPaymentModal / ReceivePaymentModal / PayoutCreditModal / vendor dialogs / pos-ui
 * record-payment-modal, each of which had its own divergent method list. Backend-agnostic by
 * design (like TreasuryPaymentModal in this same package): the caller wires onSubmit to
 * whichever endpoint applies (treasury AR/AP, pos-api credit settlement) — this component only
 * owns the amount/method/reference form and its validation.
 */
declare function SettlementModal({ open, mode, title, subjectName, amountLabel, amountValue, currency, defaultAmount, maxAmount, allowOverpayment, methods, onSubmit, onClose, isPending, extraFields, onMethodChange, }: SettlementModalProps): React$1.ReactPortal | null;

/**
 * Which methods a payment form may offer a tenant. A method backed by a gateway works only when the
 * tenant has that gateway configured and switched on, so it is shown only when treasury lists it
 * (GET /{tenant}/gateways/settlement-methods). Offline methods need no gateway and always show,
 * including M-Pesa paid by hand with its optional code (mpesa_manual) and its MTN, Airtel and
 * Other siblings (mtn_momo_manual, airtel_money_manual, other_manual). Those manual codes must
 * never be added to the gateway set below.
 */
interface UsableSettlementMethods {
    /** Online methods money can come in on. */
    collect?: string[];
    /** Online methods money can go out on. */
    payout?: string[];
}
/** Drops the gateway methods the tenant cannot use. No answer yet, or a failed one, leaves offline methods only. */
declare function usableSettlementMethods<T extends {
    value: string;
}>(methods: readonly T[], usable?: UsableSettlementMethods | null): T[];

/**
 * The payment fallback ladder, without React.
 *
 * Treasury resolves which methods a payment screen offers (GET /api/v1/pay/{tenant}/payment-options):
 * the live online gateways first (`primary`), then the fallback steps (`ladder`, e.g. the PayHero
 * offline paybill and then the manual M-Pesa code), and the methods that also show on their own
 * (`standalone`). While an online gateway is live the manual code is never primary; it only appears
 * in the ladder, or standalone when the tenant allows it.
 *
 * The runner below walks one payment intent down that ladder. Each step has a budget: the initiate
 * call gets 10 s, then an STK prompt gets 60 s before the next option is offered. Polling of the
 * intent keeps going while the payer steps down, so a late success still settles once. Polling
 * backs off 3 s, 5 s, 8 s and so on up to 15 s, stops after 40 attempts and reports "pending".
 * stop() cancels every timer and request, so a screen that unmounts never polls again.
 */
/** What treasury (or a service proxying it, such as pos-api) answers for payment-options. */
interface PaymentOptions {
    context?: string;
    /** Live online gateways in ladder order: paystack, payhero, mpesa (Daraja STK). */
    primary: string[];
    /** Fallback steps after the online ones. Always empty when primary is empty. */
    ladder: string[];
    /** Methods that also show on their own, e.g. ["mpesa_manual"] with no online gateway. */
    standalone: string[];
    /** The PayHero rails (payhero_offline is left out when it is a ladder step). */
    payhero_methods?: string[];
    version?: string;
    source?: string;
}
/** The manual M-Pesa code: a step the payer fills in by hand, never a primary option. */
declare const MPESA_MANUAL_STEP = "mpesa_manual";
/** Whether the payer completes this step by hand (the screen shows a code form). */
declare function isManualEntryStep(step: string | null | undefined): boolean;
/**
 * Reads a payment-options answer defensively. Returns null when it is not one (so the caller keeps
 * its last good answer or today's behaviour). The owner rule is enforced here too: the manual code
 * is dropped from primary, and the ladder is empty when there is no online gateway.
 */
declare function normalizePaymentOptions(raw: unknown): PaymentOptions | null;
/** The ordered steps one payment walks through: the online gateways, then the fallbacks. */
declare function ladderSteps(options: PaymentOptions | null | undefined): string[];
/** Whether the manual code shows on its own (outside the ladder). */
declare function showsManualStandalone(options: PaymentOptions | null | undefined): boolean;
/** Builds the public payment-options URL on treasury. */
declare function paymentOptionsUrl(baseUrl: string, tenant: string, context: string, extra?: {
    currency?: string;
    referenceType?: string;
    intentId?: string;
}): string;
interface LadderBudgets {
    /** How long one initiate call may take before the step counts as failed. */
    initiateMs: number;
    /** How long to wait for an STK prompt to be confirmed before offering the next option. */
    stkWaitMs: number;
    /** How long one status poll request may take. */
    pollRequestMs: number;
    /** The first poll delays; later ones keep growing (each the sum of the two before). */
    pollBackoffMs: number[];
    /** No poll delay is longer than this. */
    pollCapMs: number;
    /** Polling stops after this many attempts and the payment shows as pending. */
    maxPollAttempts: number;
}
declare const DEFAULT_LADDER_BUDGETS: LadderBudgets;
/** The delay before poll number `attempt` (0 based): 3 s, 5 s, 8 s, 13 s, then 15 s. */
declare function pollDelayMs(attempt: number, budgets?: Pick<LadderBudgets, 'pollBackoffMs' | 'pollCapMs'>): number;
/** What one status poll found. */
type PollResult = 'succeeded' | 'failed' | 'pending';
/**
 * idle: nothing started. initiating: the initiate call is running. waiting: the step started and
 * the intent is being polled. manual: the payer is filling in a code by hand (polling goes on).
 * step_failed: this step failed or timed out; the next option is offered. succeeded: settled once.
 * pending: polling ran out of attempts without an answer. stopped: the screen went away.
 */
type LadderPhase = 'idle' | 'initiating' | 'waiting' | 'manual' | 'step_failed' | 'succeeded' | 'pending' | 'stopped';
interface LadderState {
    phase: LadderPhase;
    /** The step in use, or null before the first one. */
    step: string | null;
    index: number;
    /** The option the screen may offer next, or null at the bottom of the ladder. */
    nextStep: string | null;
    /** True once the step's budget ran out or it failed: the screen shows the next option. */
    offerNext: boolean;
    /** Polls made so far for this intent. */
    attempts: number;
    /** Why the step failed: "timeout", "no_confirmation", "failed" or the initiate error message. */
    error?: string;
}
/** Runs fn after ms and returns a function that cancels it. */
type Scheduler = (fn: () => void, ms: number) => () => void;
interface LadderRunnerDeps {
    /** Starts a step on the intent (STK push, PayHero checkout, offline paybill). Must honour the signal. */
    initiate: (step: string, signal: AbortSignal) => Promise<void>;
    /** Reads the intent's status once. Errors count as pending. */
    poll: (signal: AbortSignal) => Promise<PollResult>;
    onState?: (state: LadderState) => void;
    /** Called once, the first time the intent is seen to succeed. */
    onSettled?: () => void;
    budgets?: Partial<LadderBudgets>;
    /** Timer source, swapped in tests. */
    schedule?: Scheduler;
}
interface LadderRunner {
    /** Starts the given step (by name), or the first one. */
    start: (step?: string) => void;
    /** Moves to the next step on the same intent. Polling keeps going. */
    stepDown: () => void;
    /** Settles from outside, e.g. after a manual code was accepted. Ignored after the first settle. */
    markSettled: () => void;
    /** Cancels every timer and request. Safe to call more than once; emits nothing. */
    stop: () => void;
    getState: () => LadderState;
}
/** Creates a runner for one payment intent over the given ordered steps. */
declare function createLadderRunner(steps: readonly string[], deps: LadderRunnerDeps): LadderRunner;

interface UsePaymentOptionsArgs {
    /** Treasury's base URL. Ignored when `fetcher` is given. */
    baseUrl?: string;
    /** Tenant UUID or slug. */
    tenant?: string;
    /** pos | invoice | ordering | subscription. */
    context: string;
    currency?: string;
    referenceType?: string;
    intentId?: string;
    /** Reads the answer some other way (e.g. pos-api's /pos/payment-options). Must honour the signal. */
    fetcher?: (signal: AbortSignal) => Promise<unknown>;
    /** Cache key for `fetcher`; defaults to the context. */
    cacheKey?: string;
    enabled?: boolean;
}
interface UsePaymentOptionsResult {
    /** The resolved options, the last good ones after a failure, or null when nothing is known yet. */
    options: PaymentOptions | null;
    loading: boolean;
    /** Set when the latest fetch failed (options may still hold the last good answer). */
    error: string | null;
    refetch: () => void;
}
/**
 * Loads the tenant's payment options (GET /api/v1/pay/{tenant}/payment-options). One request per
 * change with a 10 s timeout and no retry loop; a failure keeps the last good answer. null options
 * means "unknown", and the caller keeps its current behaviour.
 */
declare function usePaymentOptions(args: UsePaymentOptionsArgs): UsePaymentOptionsResult;
interface UsePaymentLadderArgs {
    steps: readonly string[];
    initiate: (step: string, signal: AbortSignal) => Promise<void>;
    poll: (signal: AbortSignal) => Promise<PollResult>;
    onSettled?: () => void;
    budgets?: Partial<LadderBudgets>;
}
/**
 * Runs the ladder for one intent and exposes its state. The runner is stopped on unmount and
 * whenever the steps change, so no poll outlives the screen.
 */
declare function usePaymentLadder(args: UsePaymentLadderArgs): {
    state: LadderState;
    start: (step?: string) => void | undefined;
    stepDown: () => void | undefined;
    markSettled: () => void | undefined;
};
interface PaymentLadderProps {
    /** From usePaymentOptions. null renders nothing (the caller keeps its own screen). */
    options: PaymentOptions | null;
    /** Starts a step on the intent (STK push, PayHero checkout, offline paybill). */
    initiate: (step: string, signal: AbortSignal) => Promise<void>;
    /** Reads the intent's status once. */
    poll: (signal: AbortSignal) => Promise<PollResult>;
    /** Called once when the intent succeeds. */
    onSettled?: () => void;
    /**
     * Renders the manual code form for mpesa_manual (and anything else typed by hand). Call
     * `settle()` once the code is accepted, so a late STK success cannot settle a second time.
     */
    renderManualEntry?: (step: string, ctx: {
        settle: () => void;
    }) => ReactNode;
    /** Extra detail under a step while it waits (e.g. paybill instructions for payhero_offline). */
    renderStepDetail?: (step: string, state: LadderState) => ReactNode;
    labelFor?: (step: string) => string;
    budgets?: Partial<LadderBudgets>;
    className?: string;
}
/**
 * The payment fallback ladder: the online gateways first, then (after a failure or when the STK
 * budget runs out) the next option on the same intent, down to the manual M-Pesa code. A manual
 * code shown standalone sits apart as its own option.
 */
declare function PaymentLadder({ options, initiate, poll, onSettled, renderManualEntry, renderStepDetail, labelFor, budgets, className, }: PaymentLadderProps): react_jsx_runtime.JSX.Element | null;

interface MoneyInputProps {
    /** The amount, or null when the field is empty. */
    value: number | null | undefined;
    /** Called with the typed amount (rounded to the currency's places), or null when cleared. */
    onChange: (value: number | null) => void;
    /** ISO 4217 code shown inside the field and used for decimal places, e.g. "KES". */
    currency: string;
    id?: string;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    /** Smallest and largest accepted amounts; the browser's validity reflects them. */
    min?: number;
    max?: number;
    /** Whole amounts only (ad budgets are whole units of the ad account's currency). */
    wholeOnly?: boolean;
    className?: string;
    inputClassName?: string;
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
    onBlur?: () => void;
}
/**
 * The one amount field: the currency code sits inside the field so every budget, price and
 * amount always shows its currency, the digits group as you leave the field ("5,000"), and the
 * value is a number rounded at the currency's decimal places (0 for UGX, 2 for KES). Styled with
 * the platform's semantic tokens like the shared comboboxes.
 */
declare function MoneyInput({ value, onChange, currency, id, name, placeholder, disabled, required, min, max, wholeOnly, className, inputClassName, onBlur, ...aria }: MoneyInputProps): react_jsx_runtime.JSX.Element;

/**
 * The ONE payment-method label registry shared by every list/report surface that shows how a
 * customer paid or how a tenant was paid (pos-ui sales list, treasury-ui transactions list,
 * receipts, exports). Previously pos-ui (`sales-shared.tsx`) and treasury-ui each kept their own
 * dictionary; centralising here also lets new methods (MTN, Airtel, bank transfer/Equity) read
 * correctly everywhere the moment they're added, instead of needing a per-surface edit.
 */
declare const PAYMENT_METHOD_LABELS: Record<string, string>;
/**
 * Resolve a display label for a payment method. When `providerName` is supplied (the tenant's
 * configured gateway/account name, e.g. "Equity Bank Uganda" or "Urban Loft Till"), it's appended
 * in parens so a generic method like `bank_transfer` or `mpesa_manual` reads as e.g.
 * "Bank Transfer (Equity Bank Uganda)" — lets a tenant trace exactly which account/provider a
 * transaction moved through, not just the generic method bucket.
 *
 * For `other_manual` the second argument is the payment label the cashier typed, so
 * getPaymentMethodLabel('other_manual', 'Voucher') reads "Other (Voucher)". A blank label is
 * ignored and the method shows as plain "Other".
 */
declare function getPaymentMethodLabel(method: string | null | undefined, providerNameOrLabel?: string | null): string;

interface LogoProps {
    className?: string;
    style?: CSSProperties;
    title?: string;
}
declare function VisaLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function MastercardLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function WhatsAppLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function AirtelMoneyLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function MtnMomoLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function MpesaLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
interface PaystackLogoProps extends LogoProps {
    /** Include the "paystack" wordmark beside the mark (default: the mark alone). */
    wordmark?: boolean;
}
declare function PaystackLogo({ className, style, title, wordmark }: PaystackLogoProps): react_jsx_runtime.JSX.Element;
declare function CashMark({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function CardMark({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
/** Multiple Pay: one bill split into parts, each paid with its own tender. */
declare function SplitPayMark({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function PayHeroLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;

interface CurrencyChangeExampleRow {
    label: string;
    originalAmount: number;
}
interface CurrencyChangeConfirmModalProps {
    open: boolean;
    fromCurrency: string;
    toCurrency: string;
    /** 1 fromCurrency = rate toCurrency. */
    rate: number | null;
    /** e.g. "Live (exchangerate-api)" or "Manual rate" or the ExchangeRate.effective_date. */
    rateSource?: string;
    /** Optional illustrative amounts (e.g. current till float, a sale total) shown converted. */
    exampleAmounts?: CurrencyChangeExampleRow[];
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
    /** Shown when `rate` is null (no rate available yet) — Confirm is disabled in that state. */
    error?: string | null;
}
/**
 * Shown whenever a tenant/outlet's configured currency is about to change (pos-ui GeneralTab,
 * treasury-ui currency settings). Summarizes the live conversion rate + a few example amounts
 * before committing, per the "always confirm a currency change with a rate summary" requirement —
 * never silently switches an outlet/tenant's currency.
 */
declare function CurrencyChangeConfirmModal({ open, fromCurrency, toCurrency, rate, rateSource, exampleAmounts, onConfirm, onCancel, loading, error, }: CurrencyChangeConfirmModalProps): React$1.ReactPortal | null;

type AccountType = 'bank' | 'mobile_money' | 'cash';
interface AccountFormValue {
    account_type: AccountType;
    account_name: string;
    bank_name: string;
    account_number: string;
    bank_branch: string;
    branch_code: string;
    currency: string;
    opening_balance: string;
}
declare const EMPTY_ACCOUNT_FORM: AccountFormValue;
interface AccountFormBankOption {
    code: string;
    name: string;
}
interface AccountFormProps {
    value: AccountFormValue;
    onChange: (value: AccountFormValue) => void;
    /** ISO codes this form's currency picker offers — pass shared-ui-lib's own SUPPORTED_CURRENCIES
     *  (this package's `./currency`) unless the consumer has a narrower/different list. */
    currencies: readonly string[];
    currencyLabel?: (code: string) => string;
    /** Optional Paystack-backed bank list + account-name verification for the `bank` type. Omit
     *  entirely to fall back to plain manual bank-name/account-number entry (no lookup). */
    banks?: AccountFormBankOption[];
    banksLoading?: boolean;
    onVerifyBank?: (accountNumber: string, bankCode: string) => Promise<{
        accountName?: string;
        error?: string;
    }>;
    verifying?: boolean;
    /** Hide the account-type selector (e.g. a consumer that only ever creates one type inline from
     *  a specific flow, like a "cash drawer" quick-add). Defaults to showing all three types. */
    hideTypeSelector?: boolean;
    className?: string;
}
declare function AccountForm({ value, onChange, currencies, currencyLabel, banks, banksLoading, onVerifyBank, verifying, hideTypeSelector, className, }: AccountFormProps): react_jsx_runtime.JSX.Element;
/** True once the fields required for the CURRENT account_type are filled in — gate a "Create"
 *  button on this rather than each consumer re-deriving the same per-type rule. */
declare function isAccountFormValid(value: AccountFormValue): boolean;

export { SETTLE_CREDIT_SALE_METHODS as $, AIRTEL_MONEY as A, BANK as B, CARD as C, DEFAULT_LADDER_BUDGETS as D, EMPTY_ACCOUNT_FORM as E, MTN_MOMO_MANUAL as F, MastercardLogo as G, MoneyInput as H, type MoneyInputProps as I, MpesaLogo as J, MtnMomoLogo as K, type LadderBudgets as L, MPESA_B2B as M, PAYOUT_METHODS as N, OTHER_MANUAL as O, PAYMENT_METHOD_LABELS as P, PAYSTACK as Q, PAY_SUPPLIER_METHODS as R, PayHeroLogo as S, PaymentLadder as T, type PaymentLadderProps as U, type PaymentOptions as V, type PaymentResult as W, PaystackLogo as X, type PaystackLogoProps as Y, type PollResult as Z, RECEIVE_METHODS as _, AIRTEL_MONEY_MANUAL as a, STORE_CREDIT as a0, type Scheduler as a1, type SettlementMethod as a2, SettlementModal as a3, type SettlementModalProps as a4, type SettlementMode as a5, type SettlementSubmitInput as a6, SplitPayMark as a7, TreasuryPaymentModal as a8, type TreasuryPaymentModalProps as a9, type UsableSettlementMethods as aa, type UsePaymentLadderArgs as ab, type UsePaymentOptionsArgs as ac, type UsePaymentOptionsResult as ad, VisaLogo as ae, WhatsAppLogo as af, createLadderRunner as ag, datetimeLocalToISO as ah, getPaymentMethodLabel as ai, isAccountFormValid as aj, isManualEntryStep as ak, ladderSteps as al, normalizePaymentOptions as am, nowDatetimeLocal as an, paymentOptionsUrl as ao, pollDelayMs as ap, showsManualStandalone as aq, usableSettlementMethods as ar, usePaymentLadder as as, usePaymentOptions as at, AccountForm as b, type AccountFormBankOption as c, type AccountFormProps as d, type AccountFormValue as e, type AccountType as f, AirtelMoneyLogo as g, BANK_TRANSFER as h, CARD_MANUAL as i, CASH as j, CHEQUE as k, CUSTOMER_ADVANCE as l, CardMark as m, CashMark as n, CurrencyChangeConfirmModal as o, type CurrencyChangeConfirmModalProps as p, type CurrencyChangeExampleRow as q, type LadderPhase as r, type LadderRunner as s, type LadderRunnerDeps as t, type LadderState as u, MPESA_B2C as v, MPESA_MANUAL as w, MPESA_MANUAL_STEP as x, MPESA_STK as y, MTN_MOMO as z };

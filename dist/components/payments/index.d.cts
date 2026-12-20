export { A as AIRTEL_MONEY, a as AIRTEL_MONEY_MANUAL, b as AccountForm, c as AccountFormBankOption, d as AccountFormProps, e as AccountFormValue, f as AccountType, B as BANK, g as BANK_TRANSFER, C as CARD, h as CARD_MANUAL, i as CASH, j as CHEQUE, k as CUSTOMER_ADVANCE, l as CurrencyChangeConfirmModal, m as CurrencyChangeConfirmModalProps, n as CurrencyChangeExampleRow, D as DEFAULT_LADDER_BUDGETS, E as EMPTY_ACCOUNT_FORM, L as LadderBudgets, o as LadderPhase, p as LadderRunner, q as LadderRunnerDeps, r as LadderState, M as MPESA_B2B, s as MPESA_B2C, t as MPESA_MANUAL, u as MPESA_MANUAL_STEP, v as MPESA_STK, w as MTN_MOMO, x as MTN_MOMO_MANUAL, y as MoneyInput, z as MoneyInputProps, O as OTHER_MANUAL, P as PAYMENT_METHOD_LABELS, F as PAYOUT_METHODS, G as PAYSTACK, H as PAY_SUPPLIER_METHODS, I as PaymentLadder, J as PaymentLadderProps, K as PaymentOptions, N as PaymentResult, Q as PollResult, R as RECEIVE_METHODS, S as SETTLE_CREDIT_SALE_METHODS, T as STORE_CREDIT, U as Scheduler, V as SettlementMethod, W as SettlementModal, X as SettlementModalProps, Y as SettlementMode, Z as SettlementSubmitInput, _ as TreasuryPaymentModal, $ as TreasuryPaymentModalProps, a0 as UsableSettlementMethods, a1 as UsePaymentLadderArgs, a2 as UsePaymentOptionsArgs, a3 as UsePaymentOptionsResult, a4 as createLadderRunner, ag as datetimeLocalToISO, a5 as getPaymentMethodLabel, a6 as isAccountFormValid, a7 as isManualEntryStep, a8 as ladderSteps, a9 as normalizePaymentOptions, ah as nowDatetimeLocal, aa as paymentOptionsUrl, ab as pollDelayMs, ac as showsManualStandalone, ad as usableSettlementMethods, ae as usePaymentLadder, af as usePaymentOptions } from '../../account-form-7Y4nzIvx.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { ReactNode } from 'react';
export { C as CURRENCY_META, a as CurrencyMeta, S as SUPPORTED_CURRENCIES, d as decimalPlacesFor, f as formatCompactCurrency, b as formatCurrency, c as formatMoneyInputValue, e as formatMoneyText, n as normalizeCurrency, p as parseMoneyInput, r as roundMoney } from '../../currency-C6THqd4Q.cjs';
export { A as AirtelMoneyLogo, C as CardMark, a as CashMark, M as MastercardLogo, b as MpesaLogo, c as MtnMomoLogo, P as PayHeroLogo, d as PaystackLogo, e as PaystackLogoProps, S as SplitPayMark, V as VisaLogo, W as WhatsAppLogo } from '../../brand-logos-DwLRTvsJ.cjs';

/**
 * The guest-facing M-Pesa prompt flow every Codevertex site shares (Hadia's contribute sheet, The
 * Nook's pay page): which provider carries the payment, what the phone is doing, and what the
 * guest can do next. Presentational only: the host passes the state it reads from its own server
 * and the actions it offers, so no site's payment rules live here.
 */
/** Who carries the payment: PayHero for M-Pesa prompts, Paystack for cards (and M-Pesa through it), Daraja direct. */
type PaymentRoute = 'payhero' | 'paystack' | 'daraja';
interface PaymentRouteMarksProps {
    route: PaymentRoute;
    /** Height of each mark in pixels. Default 24. */
    size?: number;
    className?: string;
    /** Show "via" before the carrier's mark. Default true. */
    via?: boolean;
}
/** M-Pesa with PayHero, Paystack with the cards it takes (and M-Pesa), or M-Pesa alone for Daraja. */
declare function PaymentRouteMarks({ route, size, className, via }: PaymentRouteMarksProps): react_jsx_runtime.JSX.Element;
/** Where the prompt is. `ended` means the phone said it ended but the provider has not confirmed. */
type PromptState = 'sending' | 'waiting' | 'ended' | 'failed' | 'paid' | 'stopped';
interface PromptLabels {
    sendingTitle: string;
    sendingBody: string;
    waitingTitle: string;
    waitingBody: string;
    waitingLong: string;
    endedTitle: string;
    endedBody: string;
    failedTitle: string;
    failedBody: string;
    paidTitle: string;
    paidBody: string;
    stoppedBody: string;
    retry: string;
    payOffline: string;
    checkAgain: string;
}
/** English defaults. `{amount}` and `{phone}` are filled in; a host may replace any line. */
declare const DEFAULT_PROMPT_LABELS: PromptLabels;
interface PaymentPromptProps {
    state: PromptState;
    route: PaymentRoute;
    /** Already formatted, such as "KES 5,500". */
    amount: string;
    /** Already formatted for display. */
    phone: string;
    /** The provider's own words for why it ended or failed, shown under the title. */
    reason?: string | null;
    /** True once the prompt has been open long enough to offer the other ways. */
    long?: boolean;
    labels?: Partial<PromptLabels>;
    onRetry?: () => void;
    /** Shown when the host has an offline way to pay (till or paybill and a typed code). */
    onPayOffline?: () => void;
    onCheckAgain?: () => void;
    busy?: boolean;
    /** Extra content under the message, such as the host's amounts or help link. */
    children?: ReactNode;
    className?: string;
}
/** One card for every state of an M-Pesa prompt, with the carrier's marks and the next actions. */
declare function PaymentPrompt({ state, route, amount, phone, reason, long, labels, onRetry, onPayOffline, onCheckAgain, busy, children, className }: PaymentPromptProps): react_jsx_runtime.JSX.Element;
interface PaymentPollOptions<T> {
    /** Reads the current status. A throw counts as "no answer this round". */
    read: (signal: AbortSignal) => Promise<T>;
    /** True when the answer differs from what the page already shows. Polling stops there. */
    changed: (value: T) => boolean;
    onChange: (value: T) => void;
    /** Off while the host has nothing open to watch. */
    enabled?: boolean;
    /** First wait, the cap, and how many rounds before giving up. Defaults: 3 s, 15 s, 130 rounds. */
    firstMs?: number;
    capMs?: number;
    maxRounds?: number;
}
/**
 * Watches a payment until it changes: quick at first, slower with each round (capped, with jitter
 * so many open tabs never ask together), paused while the tab is hidden, and stopped after a
 * bounded number of rounds. `stopped` lets the page offer "Check again", which restarts it.
 */
declare function usePaymentPoll<T>({ read, changed, onChange, enabled, firstMs, capMs, maxRounds }: PaymentPollOptions<T>): {
    stopped: boolean;
    checkNow: () => void;
};

/**
 * The ONE "which real account should this payment default to" resolver, shared by every
 * receive/pay/settle modal across treasury-ui and pos-ui. Mirrors treasury-api's own
 * `ledger.ResolveCashCode` tier-2 precedence client-side (method match, outlet-scoped preferred
 * over tenant-wide) purely against the account list the caller already has from `useBankAccounts`
 * — no extra request. Falls back to the first active cash-type account when no method is given or
 * nothing matches, the same convention `MarkExpensePaidModal`/pos-ui's `add-expense-modal`
 * independently duplicated before this existed.
 *
 * A pre-selected default is never a lock-in — every caller still renders a normal, editable
 * account picker; this only decides what shows up already selected.
 */
interface DefaultAccountCandidate {
    id: string;
    is_active?: boolean;
    account_type?: string;
    default_payment_methods?: string[] | null;
    default_invoice_types?: string[] | null;
    outlet_id?: string | null;
    created_at?: string | null;
}
/**
 * The same rule as treasury-api's ledger.pickDefaultAccount, so the account a payment dialog
 * pre-selects is the account the books would use: among accounts defaulting to the method, one
 * scoped to the outlet beats a tenant-wide one (another outlet's never counts), then one that
 * also defaults to the invoice type wins, then the oldest. Two accounts defaulting to the same
 * method used to resolve differently here and in the books (INV-260928-000030, 2026-10-05).
 */
declare function resolveDefaultAccount<T extends DefaultAccountCandidate>(accounts: T[] | undefined | null, method?: string | null, outletId?: string | null, invoiceType?: string | null): T | undefined;

export { DEFAULT_PROMPT_LABELS, type DefaultAccountCandidate, type PaymentPollOptions, PaymentPrompt, type PaymentPromptProps, type PaymentRoute, PaymentRouteMarks, type PaymentRouteMarksProps, type PromptLabels, type PromptState, resolveDefaultAccount, usePaymentPoll };

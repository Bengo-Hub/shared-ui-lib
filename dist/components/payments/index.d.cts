export { A as AIRTEL_MONEY, a as AIRTEL_MONEY_MANUAL, b as AccountForm, c as AccountFormBankOption, d as AccountFormProps, e as AccountFormValue, f as AccountType, g as AirtelMoneyLogo, B as BANK, h as BANK_TRANSFER, C as CARD, i as CARD_MANUAL, j as CASH, k as CHEQUE, l as CUSTOMER_ADVANCE, m as CardMark, n as CashMark, o as CurrencyChangeConfirmModal, p as CurrencyChangeConfirmModalProps, q as CurrencyChangeExampleRow, D as DEFAULT_LADDER_BUDGETS, E as EMPTY_ACCOUNT_FORM, L as LadderBudgets, r as LadderPhase, s as LadderRunner, t as LadderRunnerDeps, u as LadderState, M as MPESA_B2B, v as MPESA_B2C, w as MPESA_MANUAL, x as MPESA_MANUAL_STEP, y as MPESA_STK, z as MTN_MOMO, F as MTN_MOMO_MANUAL, G as MastercardLogo, H as MoneyInput, I as MoneyInputProps, J as MpesaLogo, K as MtnMomoLogo, O as OTHER_MANUAL, P as PAYMENT_METHOD_LABELS, N as PAYOUT_METHODS, Q as PAYSTACK, R as PAY_SUPPLIER_METHODS, S as PayHeroLogo, T as PaymentLadder, U as PaymentLadderProps, V as PaymentOptions, W as PaymentResult, X as PaystackLogo, Y as PaystackLogoProps, Z as PollResult, _ as RECEIVE_METHODS, $ as SETTLE_CREDIT_SALE_METHODS, a0 as STORE_CREDIT, a1 as Scheduler, a2 as SettlementMethod, a3 as SettlementModal, a4 as SettlementModalProps, a5 as SettlementMode, a6 as SettlementSubmitInput, a7 as SplitPayMark, a8 as TreasuryPaymentModal, a9 as TreasuryPaymentModalProps, aa as UsableSettlementMethods, ab as UsePaymentLadderArgs, ac as UsePaymentOptionsArgs, ad as UsePaymentOptionsResult, ae as VisaLogo, af as WhatsAppLogo, ag as createLadderRunner, ah as datetimeLocalToISO, ai as getPaymentMethodLabel, aj as isAccountFormValid, ak as isManualEntryStep, al as ladderSteps, am as normalizePaymentOptions, an as nowDatetimeLocal, ao as paymentOptionsUrl, ap as pollDelayMs, aq as showsManualStandalone, ar as usableSettlementMethods, as as usePaymentLadder, at as usePaymentOptions } from '../../account-form-6gArQ3ge.cjs';
export { C as CURRENCY_META, a as CurrencyMeta, S as SUPPORTED_CURRENCIES, d as decimalPlacesFor, f as formatCompactCurrency, b as formatCurrency, c as formatMoneyInputValue, e as formatMoneyText, n as normalizeCurrency, p as parseMoneyInput, r as roundMoney } from '../../currency-C6THqd4Q.cjs';
import 'react';
import 'react/jsx-runtime';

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

export { type DefaultAccountCandidate, resolveDefaultAccount };

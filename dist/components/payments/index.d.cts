export { A as AIRTEL_MONEY, a as AIRTEL_MONEY_MANUAL, b as AccountForm, c as AccountFormBankOption, d as AccountFormProps, e as AccountFormValue, f as AccountType, B as BANK, g as BANK_TRANSFER, C as CARD, h as CARD_MANUAL, i as CASH, j as CHEQUE, k as CUSTOMER_ADVANCE, l as CurrencyChangeConfirmModal, m as CurrencyChangeConfirmModalProps, n as CurrencyChangeExampleRow, D as DEFAULT_LADDER_BUDGETS, E as EMPTY_ACCOUNT_FORM, L as LadderBudgets, o as LadderPhase, p as LadderRunner, q as LadderRunnerDeps, r as LadderState, M as MPESA_B2B, s as MPESA_B2C, t as MPESA_MANUAL, u as MPESA_MANUAL_STEP, v as MPESA_STK, w as MTN_MOMO, x as MTN_MOMO_MANUAL, y as MoneyInput, z as MoneyInputProps, O as OTHER_MANUAL, P as PAYMENT_METHOD_LABELS, F as PAYOUT_METHODS, G as PAYSTACK, H as PAY_SUPPLIER_METHODS, I as PaymentLadder, J as PaymentLadderProps, K as PaymentOptions, N as PaymentResult, Q as PollResult, R as RECEIVE_METHODS, S as SETTLE_CREDIT_SALE_METHODS, T as STORE_CREDIT, U as Scheduler, V as SettlementMethod, W as SettlementModal, X as SettlementModalProps, Y as SettlementMode, Z as SettlementSubmitInput, _ as TreasuryPaymentModal, $ as TreasuryPaymentModalProps, a0 as UsableSettlementMethods, a1 as UsePaymentLadderArgs, a2 as UsePaymentOptionsArgs, a3 as UsePaymentOptionsResult, a4 as createLadderRunner, a5 as datetimeLocalToISO, a6 as getPaymentMethodLabel, a7 as isAccountFormValid, a8 as isManualEntryStep, a9 as ladderSteps, aa as normalizePaymentOptions, ab as nowDatetimeLocal, ac as paymentOptionsUrl, ad as pollDelayMs, ae as showsManualStandalone, af as usableSettlementMethods, ag as usePaymentLadder, ah as usePaymentOptions } from '../../account-form-BnbMuDSJ.cjs';
export { C as CURRENCY_META, a as CurrencyMeta, S as SUPPORTED_CURRENCIES, d as decimalPlacesFor, f as formatCompactCurrency, b as formatCurrency, c as formatMoneyInputValue, e as formatMoneyText, n as normalizeCurrency, p as parseMoneyInput, r as roundMoney } from '../../currency-C6THqd4Q.cjs';
export { A as AirtelMoneyLogo, C as CardMark, a as CashMark, M as MastercardLogo, b as MpesaLogo, c as MtnMomoLogo, P as PayHeroLogo, d as PaystackLogo, e as PaystackLogoProps, S as SplitPayMark, V as VisaLogo, W as WhatsAppLogo } from '../../brand-logos-DwLRTvsJ.cjs';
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

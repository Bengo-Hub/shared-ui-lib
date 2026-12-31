export { SSOLoginModal, type SSOLoginModalProps, type SSOLoginResult } from './components/auth/sso-login-modal';
export { TreasuryPaymentModal, type PaymentResult, type TreasuryPaymentModalProps } from './components/payments/treasury-payment-modal';
export {
  SettlementModal,
  type SettlementMode,
  type SettlementMethod,
  type SettlementModalProps,
  type SettlementSubmitInput,
  RECEIVE_METHODS,
  PAYOUT_METHODS,
  PAY_SUPPLIER_METHODS,
  SETTLE_CREDIT_SALE_METHODS,
  CASH,
  MPESA_STK,
  MPESA_MANUAL,
  MTN_MOMO_MANUAL,
  AIRTEL_MONEY_MANUAL,
  OTHER_MANUAL,
  BANK,
  CHEQUE,
  CARD,
  CARD_MANUAL,
  PAYSTACK,
  STORE_CREDIT,
  CUSTOMER_ADVANCE,
  MPESA_B2C,
  MPESA_B2B,
  MTN_MOMO,
  AIRTEL_MONEY,
  BANK_TRANSFER,
} from './components/payments/settlement-modal';
export { usableSettlementMethods, type UsableSettlementMethods } from './components/payments/usable-settlement-methods';
export {
  DEFAULT_LADDER_BUDGETS,
  MPESA_MANUAL_STEP,
  createLadderRunner,
  isManualEntryStep,
  ladderSteps,
  normalizePaymentOptions,
  paymentOptionsUrl,
  pollDelayMs,
  showsManualStandalone,
  type LadderBudgets,
  type LadderPhase,
  type LadderRunner,
  type LadderRunnerDeps,
  type LadderState,
  type PaymentOptions,
  type PollResult,
  type Scheduler,
} from './components/payments/payment-ladder';
export {
  PaymentLadder,
  usePaymentLadder,
  usePaymentOptions,
  type PaymentLadderProps,
  type UsePaymentLadderArgs,
  type UsePaymentOptionsArgs,
  type UsePaymentOptionsResult,
} from './components/payments/payment-ladder-view';
export {
  CURRENCY_META,
  SUPPORTED_CURRENCIES,
  formatCurrency,
  formatCompactCurrency,
  decimalPlacesFor,
  normalizeCurrency,
  parseMoneyInput,
  roundMoney,
  formatMoneyInputValue,
  formatMoneyText,
  type CurrencyMeta,
} from './components/payments/currency';
export { MoneyInput, type MoneyInputProps } from './components/payments/money-input';
export {
  PAYMENT_METHOD_LABELS,
  getPaymentMethodLabel,
} from './components/payments/payment-method-labels';
export {
  AirtelMoneyLogo,
  CardMark,
  CashMark,
  SplitPayMark,
  MpesaLogo,
  MtnMomoLogo,
  PayHeroLogo,
  PaystackLogo,
  type PaystackLogoProps,
} from './components/payments/brand-logos';
export {
  CurrencyChangeConfirmModal,
  type CurrencyChangeConfirmModalProps,
  type CurrencyChangeExampleRow,
} from './components/payments/currency-change-confirm-modal';
export {
  AccountForm,
  EMPTY_ACCOUNT_FORM,
  isAccountFormValid,
  type AccountType,
  type AccountFormValue,
  type AccountFormProps,
  type AccountFormBankOption,
} from './components/payments/account-form';
export { TrackingIframeModal, type TrackingIframeModalProps } from './components/tracking/tracking-iframe-modal';
export {
  PdfPreview,
  type PdfPreviewProps,
  useDocumentPreview,
  type DocumentPreviewProps,
  type OpenPreviewOptions,
  ImagePreview,
  type ImagePreviewProps,
  useImagePreview,
  type ImagePreviewPropsShape,
  type OpenImagePreviewOptions,
} from './components/documents';
export {
  OfflineSyncBanner,
  SyncedConfirmation,
  type OfflineSyncBannerProps,
  OfflineBar,
  type OfflineBarProps,
  PwaUpdater,
  type PwaUpdaterProps,
  useOnlineStatus,
  useOfflineSync,
  registerServiceWorker,
  type UseOfflineSyncOptions,
  type OfflineSyncState,
} from './components/offline';
export {
  SupplierForm,
  type SupplierFormProps,
  type SupplierFormValues,
  type SupplierPaymentMethod,
  type CreatedSupplier,
  type SupplierBankFieldRenderArgs,
} from './components/suppliers';
export {
  SearchableCombobox,
  type ComboboxOption,
  type SearchableComboboxProps,
} from './components/combobox';
export { PoweredByBadge, type PoweredByBadgeProps } from './components/branding/powered-by';
export {
  tenantBrandWord,
  serviceAppName,
  serviceShortName,
  serviceFullName,
  serviceBrandingMap,
  serviceBrandingEntry,
} from './components/branding/service-name';
// PhoneInputField/CountrySelect/FlagIcon are deliberately NOT re-exported here — they pull in
// react-phone-number-input, a class-component library that breaks Turbopack's static-generation
// bundling for ANY consumer's page (confirmed live: hospital-ui's static "/" route failed with
// "Super expression must either be null or a function" purely from this barrel re-export, despite
// never importing PhoneInputField anywhere in its own source — v0.1.73 built clean, v0.1.74 broke
// it). Import from the dedicated subpath instead: '@bengo-hub/shared-ui-lib/contact' (already the
// documented, actually-used pattern in every real consumer — auth-ui, treasury-ui,
// ordering-frontend). This keeps that dependency out of every OTHER app's bundle entirely.
export {
  RichTextEditor,
  RichText,
  type RichTextEditorProps,
  type RichTextEditorApi,
  type UploadedEditorImage,
} from './components/rich-text-editor';
export {
  DataTable,
  type DataTableProps,
  Checkbox,
  BulkActionBar,
  SortButton,
  FunnelFilter,
  ColumnVisibilityButton,
  TableFooter,
  exportRowsAsCsv,
  type BulkAction,
  type ColumnFilterState,
  type DataTableColumn,
  type FilterMap,
  type FilterOption,
  type SortDir,
  type SortState,
} from './components/data-table';
export {
  CookieNotice,
  LegalLinks,
  useCookieConsent,
  useCookieConsentState,
  openCookieSettings,
  legalUrls,
  PLATFORM_LEGAL_ENTITY,
  type CookieNoticeProps,
  type LegalLinksProps,
  type ConsentCategory,
  type CookieConsentState,
} from './components/legal';
export {
  MEDIA_IMAGE_WIDTHS,
  snapImageWidth,
  isTransformableImage,
  transformImageUrl,
  imageSrcSet,
  mediaImageLoader,
  mediaImageLoaderFor,
  MediaImage,
  type TransformOptions,
  type ImageLoaderProps,
  type MediaImageProps,
} from './components/media';
export {
  DEFAULT_TIME_ZONE,
  isValidTimeZone,
  resolveTimeZone,
  getActiveTimeZone,
  getBusinessTimeZone,
  setActiveTimeZone,
  applyUserTimeZone,
  subscribeTimeZone,
  formatDate,
  formatDateTime,
  formatTime,
  toUserZone,
  type TimeZoneUser,
  type TimeZoneTenant,
  type DateInput,
  type DateFormatOptions,
} from './components/format';
export { useUserTimeZone } from './components/format/use-user-time-zone';
export {
  AppSidebar,
  AppSidebarMenuButton,
  ThemeToggleButton,
  TenantLogo,
  MobileBottomNav,
  type AppSidebarProps,
  type AppSidebarItem,
  type AppSidebarGroup,
  type AppSidebarBrand,
  type AppSidebarUser,
  type AppSidebarLabels,
  type AppSidebarLinkComponent,
  type AppSidebarMenuButtonProps,
  type ThemeToggleButtonProps,
  type TenantLogoProps,
  type TenantLogoSize,
  type MobileBottomNavProps,
  type MobileNavTab,
} from './components/navigation';
// Signature: the pad and the auth-api calls need nothing extra, so they are on this barrel.
// useMySignature, SavedSignatureField and SignatureRequestPrompt use @tanstack/react-query (an
// optional peer), so they are only on '@bengo-hub/shared-ui-lib/signature'. That keeps the
// react-query import out of apps that use this barrel without it.
export { SignaturePad, type SignaturePadHandle, type SignaturePadProps } from './components/signature/signature-pad';
export {
  SIGNATURE_API_PATHS,
  SignatureApiError,
  fetchMySignatureMeta,
  fetchMySignatureImage,
  saveMySignature,
  deleteMySignature,
  type SignatureApiConfig,
  type SignatureMeta,
} from './components/signature/signature-api';
export { imageFileToPngDataUrl } from './components/signature/signature-image';

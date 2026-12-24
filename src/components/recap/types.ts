/**
 * The year-in-review contract, mirroring Go `github.com/Bengo-Hub/httpware/recap` (contract 1).
 * Every service serves its recap in this shape, so one viewer shows any of them.
 */
export type RecapScope =
  | 'business'
  | 'outlet'
  | 'staff'
  | 'customer'
  | 'guest'
  | 'host'
  | 'giver'
  | 'resident';

export type RecapCardKind = 'stat' | 'top_list' | 'peak' | 'growth' | 'milestone';

export interface RecapItem {
  label: string;
  value: number;
  unit?: string;
  person?: boolean;
}

export interface RecapCard {
  kind: RecapCardKind;
  key: string;
  source: string;
  title: string;
  value: number;
  unit?: string;
  display: string;
  label?: string;
  compare?: number;
  change_pct?: number;
  items?: RecapItem[];
  caption?: string;
}

export interface RecapMissingSource {
  source: string;
  reason: 'not_on_plan' | 'unavailable' | 'no_activity' | string;
}

export interface Recap {
  contract: number;
  scope: RecapScope;
  subject_id?: string;
  year: number;
  label: string;
  locale: 'en' | 'sw' | string;
  timezone: string;
  period_from: string;
  period_to: string;
  covered_to: string;
  final: boolean;
  computed_at: string;
  version: number;
  sources: string[];
  missing?: RecapMissingSource[];
  cards: RecapCard[];
}

/** Colours for a recap, normally the tenant's brand colours (hex). */
export interface RecapTheme {
  /** Main background colour (the tenant's primary colour). */
  primary: string;
  /** Second colour used on alternate cards. Defaults to a near-black. */
  secondary?: string;
  /** Third colour for highlights. Defaults to the primary colour. */
  accent?: string;
}

/** Who and what the cards are branded with. */
export interface RecapBrand {
  /** The business name shown on every card. */
  name: string;
  /** Logo URL; drawn on exported images when it loads in time, skipped otherwise. */
  logoUrl?: string | null;
  theme: RecapTheme;
}

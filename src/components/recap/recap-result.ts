import type { Recap } from './types';

/** A recap the service is still computing: it answered 202 and queued the work. */
export interface RecapComputing {
  status: 'computing';
}

/** What a recap endpoint returns once read: a recap, "computing", or nothing (204, out of season, no activity). */
export type RecapResult = Recap | RecapComputing | null;

export function isRecapComputing(r: RecapResult | undefined): r is RecapComputing {
  return !!r && (r as RecapComputing).status === 'computing';
}

/** The recap inside a result, or null. */
export function asRecap(r: RecapResult | undefined): Recap | null {
  return r && !isRecapComputing(r) && Array.isArray((r as Recap).cards) ? (r as Recap) : null;
}

/** Reads a recap endpoint's body: an empty 204 body or anything without cards is no recap. */
export function normaliseRecapResult(data: unknown): RecapResult {
  if (!data || typeof data !== 'object') return null;
  if ((data as RecapComputing).status === 'computing') return { status: 'computing' };
  return Array.isArray((data as Recap).cards) ? (data as Recap) : null;
}

/** The most polls an app makes while one recap computes. */
export const RECAP_MAX_POLLS = 8;

/**
 * The wait before poll number `polls` (0 for the first) while a recap computes: 5 s, 10 s,
 * 20 s, then 40 s, and false after RECAP_MAX_POLLS, so a slow or failed compute never turns
 * into a request flood. Use it as react-query's refetchInterval.
 */
export function recapPollDelay(polls: number): number | false {
  const n = polls < 0 ? 0 : polls;
  if (n >= RECAP_MAX_POLLS) return false;
  return Math.min(5000 * 2 ** n, 40_000);
}

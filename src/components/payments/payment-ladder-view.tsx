"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MPESA_MANUAL_STEP,
  createLadderRunner,
  isManualEntryStep,
  ladderSteps,
  normalizePaymentOptions,
  paymentOptionsUrl,
  type LadderBudgets,
  type LadderRunner,
  type LadderState,
  type PaymentOptions,
  type PollResult,
} from './payment-ladder';
import { getPaymentMethodLabel } from './payment-method-labels';

/** The last good answer per URL (or key), so a failed refresh keeps the screen usable. */
const lastGoodOptions = new Map<string, PaymentOptions>();

const OPTIONS_TIMEOUT_MS = 10_000;

export interface UsePaymentOptionsArgs {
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

export interface UsePaymentOptionsResult {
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
export function usePaymentOptions(args: UsePaymentOptionsArgs): UsePaymentOptionsResult {
  const { baseUrl, tenant, context, currency, referenceType, intentId, fetcher, cacheKey, enabled = true } = args;
  const url = !fetcher && baseUrl && tenant ? paymentOptionsUrl(baseUrl, tenant, context, { currency, referenceType, intentId }) : null;
  const key = fetcher ? `fetcher:${cacheKey ?? context}` : url;
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [options, setOptions] = useState<PaymentOptions | null>(() => (key ? lastGoodOptions.get(key) ?? null : null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!enabled || !key) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), OPTIONS_TIMEOUT_MS);
    let cancelled = false;
    setLoading(true);
    const load = async (): Promise<unknown> => {
      if (fetcherRef.current) return fetcherRef.current(ctrl.signal);
      const res = await fetch(url as string, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`payment options: HTTP ${res.status}`);
      return res.json();
    };
    load()
      .then((raw) => {
        if (cancelled) return;
        const parsed = normalizePaymentOptions(raw);
        if (!parsed) throw new Error('payment options: unexpected answer');
        lastGoodOptions.set(key, parsed);
        setOptions(parsed);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setOptions(lastGoodOptions.get(key) ?? null);
        setError(err instanceof Error ? err.message : 'payment options unavailable');
      })
      .finally(() => {
        clearTimeout(timer);
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [enabled, key, url, nonce]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { options, loading, error, refetch };
}

export interface UsePaymentLadderArgs {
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
export function usePaymentLadder(args: UsePaymentLadderArgs) {
  const { steps, budgets } = args;
  const latest = useRef(args);
  latest.current = args;
  const stepsKey = steps.join(',');
  const runnerRef = useRef<LadderRunner | null>(null);
  const [state, setState] = useState<LadderState>({
    phase: 'idle', step: null, index: -1, nextStep: steps[0] ?? null, offerNext: false, attempts: 0,
  });

  useEffect(() => {
    const runner = createLadderRunner(stepsKey ? stepsKey.split(',') : [], {
      initiate: (step, signal) => latest.current.initiate(step, signal),
      poll: (signal) => latest.current.poll(signal),
      onSettled: () => latest.current.onSettled?.(),
      onState: setState,
      budgets,
    });
    runnerRef.current = runner;
    setState(runner.getState());
    return () => {
      runner.stop();
      if (runnerRef.current === runner) runnerRef.current = null;
    };
    // budgets is read once per runner; a new steps list makes a new runner.
  }, [stepsKey]);

  const start = useCallback((step?: string) => runnerRef.current?.start(step), []);
  const stepDown = useCallback(() => runnerRef.current?.stepDown(), []);
  const markSettled = useCallback(() => runnerRef.current?.markSettled(), []);
  return { state, start, stepDown, markSettled };
}

export interface PaymentLadderProps {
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
  renderManualEntry?: (step: string, ctx: { settle: () => void }) => ReactNode;
  /** Extra detail under a step while it waits (e.g. paybill instructions for payhero_offline). */
  renderStepDetail?: (step: string, state: LadderState) => ReactNode;
  labelFor?: (step: string) => string;
  budgets?: Partial<LadderBudgets>;
  className?: string;
}

const buttonBase =
  'inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50';
const primaryButton = `${buttonBase} bg-primary text-primary-foreground hover:bg-primary/90`;
const secondaryButton = `${buttonBase} border border-border bg-background text-foreground hover:bg-muted`;

function statusText(state: LadderState, label: (s: string) => string): string {
  const step = state.step ? label(state.step) : '';
  switch (state.phase) {
    case 'initiating':
      return `Starting ${step}...`;
    case 'waiting':
      return state.offerNext
        ? `No confirmation from ${step} yet. We are still checking, or you can pay another way.`
        : `Waiting for you to approve the ${step} payment.`;
    case 'step_failed':
      return state.error === 'timeout'
        ? `${step} did not respond in time.`
        : `${step} did not go through.`;
    case 'succeeded':
      return 'Payment received.';
    case 'pending':
      return 'Your payment is pending. We will confirm it as soon as it arrives.';
    default:
      return '';
  }
}

/**
 * The payment fallback ladder: the online gateways first, then (after a failure or when the STK
 * budget runs out) the next option on the same intent, down to the manual M-Pesa code. A manual
 * code shown standalone sits apart as its own option.
 */
export function PaymentLadder({
  options,
  initiate,
  poll,
  onSettled,
  renderManualEntry,
  renderStepDetail,
  labelFor,
  budgets,
  className,
}: PaymentLadderProps) {
  const steps = ladderSteps(options);
  // Standalone options sit beside the online ones; one that is also a ladder step reuses its slot.
  const standalone = (options?.standalone ?? []).filter((s) => !options?.primary.includes(s));
  const allSteps = [...steps, ...standalone.filter((s) => !steps.includes(s))];
  const label = labelFor ?? ((s: string) => getPaymentMethodLabel(s));
  const { state, start, stepDown, markSettled } = usePaymentLadder({ steps: allSteps, initiate, poll, onSettled, budgets });

  if (!options) return null;

  const busy = state.phase === 'initiating' || (state.phase === 'waiting' && !state.offerNext);
  const finished = state.phase === 'succeeded' || state.phase === 'pending';
  // The next option only steps within the ladder; a standalone code is always offered on its own.
  const nextInLadder = state.index >= 0 && state.index + 1 < steps.length ? steps[state.index + 1] : null;
  const message = statusText(state, label);

  return (
    <div className={className ?? 'flex flex-col gap-3'}>
      {state.phase === 'idle' && (
        <div className="flex flex-col gap-2">
          {options.primary.map((step) => (
            <button key={step} type="button" className={primaryButton} onClick={() => start(step)}>
              Pay with {label(step)}
            </button>
          ))}
          {standalone.map((step) => (
            <button key={step} type="button" className={secondaryButton} onClick={() => start(step)}>
              {label(step)}
            </button>
          ))}
        </div>
      )}

      {message && (
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}

      {state.step && !finished && renderStepDetail?.(state.step, state)}

      {state.phase === 'manual' && state.step && isManualEntryStep(state.step) && renderManualEntry?.(state.step, { settle: markSettled })}

      {!finished && state.offerNext && nextInLadder && (
        <button type="button" className={secondaryButton} disabled={busy} onClick={stepDown}>
          {nextInLadder === MPESA_MANUAL_STEP ? 'Enter the M-Pesa code instead' : `Try ${label(nextInLadder)} instead`}
        </button>
      )}

      {state.phase === 'step_failed' && !nextInLadder && state.step && (
        <button type="button" className={secondaryButton} onClick={() => start(state.step ?? undefined)}>
          Try {label(state.step)} again
        </button>
      )}
    </div>
  );
}

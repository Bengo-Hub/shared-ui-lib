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
export interface PaymentOptions {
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
export const MPESA_MANUAL_STEP = 'mpesa_manual';

/** Steps the payer completes by hand on this screen; the runner does not initiate them. */
const MANUAL_ENTRY_STEPS = new Set([MPESA_MANUAL_STEP]);

/** Steps with no phone prompt to wait for (the payer pays offline), so no STK budget applies. */
const NO_PROMPT_STEPS = new Set([MPESA_MANUAL_STEP, 'payhero_offline']);

/** Whether the payer completes this step by hand (the screen shows a code form). */
export function isManualEntryStep(step: string | null | undefined): boolean {
  return !!step && MANUAL_ENTRY_STEPS.has(step);
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const v of value) {
    if (typeof v === 'string' && v.trim() !== '' && !out.includes(v.trim())) out.push(v.trim());
  }
  return out;
}

/**
 * Reads a payment-options answer defensively. Returns null when it is not one (so the caller keeps
 * its last good answer or today's behaviour). The owner rule is enforced here too: the manual code
 * is dropped from primary, and the ladder is empty when there is no online gateway.
 */
export function normalizePaymentOptions(raw: unknown): PaymentOptions | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.primary) && !Array.isArray(r.standalone)) return null;
  const primary = stringList(r.primary).filter((s) => !MANUAL_ENTRY_STEPS.has(s));
  const ladder = primary.length > 0 ? stringList(r.ladder).filter((s) => !primary.includes(s)) : [];
  const out: PaymentOptions = { primary, ladder, standalone: stringList(r.standalone) };
  if (primary.length === 0 && out.standalone.length === 0) out.standalone = [MPESA_MANUAL_STEP];
  if (typeof r.context === 'string') out.context = r.context;
  if (Array.isArray(r.payhero_methods)) out.payhero_methods = stringList(r.payhero_methods);
  if (typeof r.version === 'string') out.version = r.version;
  if (typeof r.source === 'string') out.source = r.source;
  return out;
}

/** The ordered steps one payment walks through: the online gateways, then the fallbacks. */
export function ladderSteps(options: PaymentOptions | null | undefined): string[] {
  if (!options) return [];
  const out: string[] = [];
  for (const s of [...options.primary, ...options.ladder]) if (!out.includes(s)) out.push(s);
  return out;
}

/** Whether the manual code shows on its own (outside the ladder). */
export function showsManualStandalone(options: PaymentOptions | null | undefined): boolean {
  return !!options?.standalone.includes(MPESA_MANUAL_STEP);
}

/** Builds the public payment-options URL on treasury. */
export function paymentOptionsUrl(
  baseUrl: string,
  tenant: string,
  context: string,
  extra: { currency?: string; referenceType?: string; intentId?: string } = {},
): string {
  const qs = new URLSearchParams({ context });
  if (extra.currency) qs.set('currency', extra.currency);
  if (extra.referenceType) qs.set('reference_type', extra.referenceType);
  if (extra.intentId) qs.set('intent_id', extra.intentId);
  return `${baseUrl.replace(/\/+$/, '')}/api/v1/pay/${encodeURIComponent(tenant)}/payment-options?${qs.toString()}`;
}

export interface LadderBudgets {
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

export const DEFAULT_LADDER_BUDGETS: LadderBudgets = {
  initiateMs: 10_000,
  stkWaitMs: 60_000,
  pollRequestMs: 10_000,
  pollBackoffMs: [3_000, 5_000, 8_000],
  pollCapMs: 15_000,
  maxPollAttempts: 40,
};

/** The delay before poll number `attempt` (0 based): 3 s, 5 s, 8 s, 13 s, then 15 s. */
export function pollDelayMs(attempt: number, budgets: Pick<LadderBudgets, 'pollBackoffMs' | 'pollCapMs'> = DEFAULT_LADDER_BUDGETS): number {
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

/** What one status poll found. */
export type PollResult = 'succeeded' | 'failed' | 'pending';

/**
 * idle: nothing started. initiating: the initiate call is running. waiting: the step started and
 * the intent is being polled. manual: the payer is filling in a code by hand (polling goes on).
 * step_failed: this step failed or timed out; the next option is offered. succeeded: settled once.
 * pending: polling ran out of attempts without an answer. stopped: the screen went away.
 */
export type LadderPhase = 'idle' | 'initiating' | 'waiting' | 'manual' | 'step_failed' | 'succeeded' | 'pending' | 'stopped';

export interface LadderState {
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
export type Scheduler = (fn: () => void, ms: number) => () => void;

const defaultScheduler: Scheduler = (fn, ms) => {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
};

export interface LadderRunnerDeps {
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

export interface LadderRunner {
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

function errorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return typeof err === 'string' && err ? err : 'failed';
}

/** Creates a runner for one payment intent over the given ordered steps. */
export function createLadderRunner(steps: readonly string[], deps: LadderRunnerDeps): LadderRunner {
  const budgets: LadderBudgets = { ...DEFAULT_LADDER_BUDGETS, ...deps.budgets };
  const schedule = deps.schedule ?? defaultScheduler;
  let state: LadderState = { phase: 'idle', step: null, index: -1, nextStep: steps[0] ?? null, offerNext: false, attempts: 0 };
  let stopped = false;
  let settled = false;
  let polling = false;
  // Set once a step started on the intent; only then is there anything to poll.
  let initiated = false;
  let runId = 0;
  let cancelPollTimer: (() => void) | null = null;
  let cancelStkTimer: (() => void) | null = null;
  let initiateAbort: AbortController | null = null;
  let pollAbort: AbortController | null = null;

  const done = () => stopped || settled;

  function emit(patch: Partial<LadderState>) {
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
    emit({ phase: 'succeeded', offerNext: false, error: undefined });
    deps.onSettled?.();
  }

  function scheduleNextPoll() {
    if (done()) return;
    if (state.attempts >= budgets.maxPollAttempts) {
      polling = false;
      clearStepTimers();
      emit({ phase: 'pending', offerNext: false });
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
    let result: PollResult = 'pending';
    try {
      result = await deps.poll(ctrl.signal);
    } catch {
      result = 'pending';
    } finally {
      cancelTimeout();
      if (pollAbort === ctrl) pollAbort = null;
    }
    if (done()) return;
    emit({ attempts: state.attempts + 1 });
    if (result === 'succeeded') {
      settle();
      return;
    }
    if (result === 'failed') {
      // The intent failed (prompt declined or expired). Polling resumes when the next step starts.
      polling = false;
      clearStepTimers();
      emit({ phase: 'step_failed', offerNext: true, error: 'failed' });
      return;
    }
    scheduleNextPoll();
  }

  function startPolling() {
    if (polling || done()) return;
    polling = true;
    scheduleNextPoll();
  }

  async function goTo(index: number) {
    if (done()) return;
    const step = steps[index];
    if (!step) return;
    clearStepTimers();
    const id = ++runId;
    const nextStep = steps[index + 1] ?? null;

    if (MANUAL_ENTRY_STEPS.has(step)) {
      // The payer types a code; any earlier prompt may still land, so polling goes on.
      emit({ phase: 'manual', step, index, nextStep, offerNext: false, error: undefined });
      if (initiated) startPolling();
      return;
    }

    emit({ phase: 'initiating', step, index, nextStep, offerNext: false, error: undefined });
    const ctrl = new AbortController();
    initiateAbort = ctrl;
    let timedOut = false;
    const cancelTimeout = schedule(() => {
      timedOut = true;
      ctrl.abort();
    }, budgets.initiateMs);
    let failure: string | null = null;
    try {
      await deps.initiate(step, ctrl.signal);
    } catch (err) {
      failure = timedOut ? 'timeout' : errorMessage(err);
    } finally {
      cancelTimeout();
      if (initiateAbort === ctrl) initiateAbort = null;
    }
    if (id !== runId || done()) return;
    if (failure === null && timedOut) failure = 'timeout';
    if (failure !== null) {
      emit({ phase: 'step_failed', offerNext: true, error: failure });
      return;
    }

    initiated = true;
    emit({ phase: 'waiting', offerNext: false });
    if (!NO_PROMPT_STEPS.has(step)) {
      cancelStkTimer = schedule(() => {
        cancelStkTimer = null;
        if (id === runId && !done() && state.phase === 'waiting') emit({ offerNext: true, error: 'no_confirmation' });
      }, budgets.stkWaitMs);
    }
    startPolling();
  }

  return {
    start(step?: string) {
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
      state = { ...state, phase: 'stopped' };
    },
    getState: () => state,
  };
}

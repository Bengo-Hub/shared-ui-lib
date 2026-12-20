'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { MastercardLogo, MpesaLogo, PayHeroLogo, PaystackLogo, VisaLogo } from './brand-logos';

/**
 * The guest-facing M-Pesa prompt flow every Codevertex site shares (Hadia's contribute sheet, The
 * Nook's pay page): which provider carries the payment, what the phone is doing, and what the
 * guest can do next. Presentational only: the host passes the state it reads from its own server
 * and the actions it offers, so no site's payment rules live here.
 */

/** Who carries the payment: PayHero for M-Pesa prompts, Paystack for cards (and M-Pesa through it), Daraja direct. */
export type PaymentRoute = 'payhero' | 'paystack' | 'daraja';

export interface PaymentRouteMarksProps {
  route: PaymentRoute;
  /** Height of each mark in pixels. Default 24. */
  size?: number;
  className?: string;
  /** Show "via" before the carrier's mark. Default true. */
  via?: boolean;
}

/** M-Pesa with PayHero, Paystack with the cards it takes (and M-Pesa), or M-Pesa alone for Daraja. */
export function PaymentRouteMarks({ route, size = 24, className, via = true }: PaymentRouteMarksProps) {
  const h = { height: size, width: 'auto' } as const;
  const sep = via ? <span className="text-xs text-muted-foreground">via</span> : null;
  return (
    <span className={['inline-flex items-center gap-2', className].filter(Boolean).join(' ')}>
      {route === 'paystack' ? (
        <>
          <MpesaLogo style={h} />
          <VisaLogo style={h} />
          <MastercardLogo style={h} />
          {sep}
          <PaystackLogo style={h} wordmark />
        </>
      ) : (
        <>
          <MpesaLogo style={h} />
          {route === 'payhero' && (
            <>
              {sep}
              <PayHeroLogo style={h} />
            </>
          )}
        </>
      )}
    </span>
  );
}

/** Where the prompt is. `ended` means the phone said it ended but the provider has not confirmed. */
export type PromptState = 'sending' | 'waiting' | 'ended' | 'failed' | 'paid' | 'stopped';

export interface PromptLabels {
  sendingTitle: string; sendingBody: string;
  waitingTitle: string; waitingBody: string; waitingLong: string;
  endedTitle: string; endedBody: string;
  failedTitle: string; failedBody: string;
  paidTitle: string; paidBody: string;
  stoppedBody: string;
  retry: string; payOffline: string; checkAgain: string;
}

/** English defaults. `{amount}` and `{phone}` are filled in; a host may replace any line. */
export const DEFAULT_PROMPT_LABELS: PromptLabels = {
  sendingTitle: 'Sending the prompt', sendingBody: 'We are sending an M-Pesa prompt for {amount} to {phone}.',
  waitingTitle: 'Check your phone', waitingBody: 'Enter your M-Pesa PIN on {phone} to pay {amount}. This page updates by itself.',
  waitingLong: 'No prompt yet? You can send it again, or pay by M-Pesa yourself. Do not pay twice if M-Pesa says you paid.',
  endedTitle: 'The prompt ended', endedBody: 'Your phone says the prompt ended. Nothing was taken. You can try again or pay another way.',
  failedTitle: 'The payment did not go through', failedBody: 'Nothing was taken. You can try again or pay another way.',
  paidTitle: 'Payment received', paidBody: 'Thank you. We have your payment of {amount}.',
  stoppedBody: 'We stopped checking automatically. If you paid, check again.',
  retry: 'Send the prompt again', payOffline: 'Pay by M-Pesa yourself', checkAgain: 'Check again',
};

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k: string) => v[k] ?? m);

export interface PaymentPromptProps {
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
export function PaymentPrompt({ state, route, amount, phone, reason, long, labels, onRetry, onPayOffline, onCheckAgain, busy, children, className }: PaymentPromptProps) {
  const l = { ...DEFAULT_PROMPT_LABELS, ...labels };
  const v = { amount, phone };
  const title = { sending: l.sendingTitle, waiting: l.waitingTitle, ended: l.endedTitle, failed: l.failedTitle, paid: l.paidTitle, stopped: l.waitingTitle }[state];
  const body = { sending: l.sendingBody, waiting: l.waitingBody, ended: l.endedBody, failed: l.failedBody, paid: l.paidBody, stopped: l.stoppedBody }[state];
  const open = state === 'sending' || state === 'waiting';
  const canRetry = !!onRetry && (state === 'ended' || state === 'failed' || (state === 'waiting' && long) || state === 'stopped');
  const canOffline = !!onPayOffline && state !== 'paid' && (state !== 'waiting' || long) && state !== 'sending';
  const btn = 'inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60';
  return (
    <section aria-live="polite" className={['grid gap-4', className].filter(Boolean).join(' ')}>
      <PaymentRouteMarks route={route} />
      <div className="flex items-start gap-3">
        {open && <span aria-hidden="true" className="mt-1.5 size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" />}
        <div className="grid gap-1.5">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p>{fill(body, v)}</p>
          {reason && (state === 'ended' || state === 'failed') && <p className="text-sm text-muted-foreground">{reason}</p>}
          {state === 'waiting' && long && <p className="text-sm text-muted-foreground">{l.waitingLong}</p>}
        </div>
      </div>
      {children}
      {(canRetry || canOffline || (state === 'stopped' && onCheckAgain)) && (
        <div className="flex flex-wrap gap-3">
          {canRetry && <button type="button" onClick={onRetry} disabled={busy} className={`${btn} bg-primary text-primary-foreground hover:opacity-90`}>{l.retry}</button>}
          {canOffline && <button type="button" onClick={onPayOffline} disabled={busy} className={`${btn} border border-border hover:bg-muted`}>{l.payOffline}</button>}
          {state === 'stopped' && onCheckAgain && <button type="button" onClick={onCheckAgain} disabled={busy} className={`${btn} border border-border hover:bg-muted`}>{l.checkAgain}</button>}
        </div>
      )}
    </section>
  );
}

export interface PaymentPollOptions<T> {
  /** Reads the current status. A throw counts as "no answer this round". */
  read: (signal: AbortSignal) => Promise<T>;
  /** True when the answer differs from what the page already shows. Polling stops there. */
  changed: (value: T) => boolean;
  onChange: (value: T) => void;
  /** Off while the host has nothing open to watch. */
  enabled?: boolean;
  /** First wait, the cap, and how many rounds before giving up. Defaults: 3 s, 15 s, 130 rounds. */
  firstMs?: number; capMs?: number; maxRounds?: number;
}

/**
 * Watches a payment until it changes: quick at first, slower with each round (capped, with jitter
 * so many open tabs never ask together), paused while the tab is hidden, and stopped after a
 * bounded number of rounds. `stopped` lets the page offer "Check again", which restarts it.
 */
export function usePaymentPoll<T>({ read, changed, onChange, enabled = true, firstMs = 3000, capMs = 15000, maxRounds = 130 }: PaymentPollOptions<T>) {
  const [stopped, setStopped] = useState(false);
  const [run, setRun] = useState(0);
  const cbs = useRef({ read, changed, onChange });
  cbs.current = { read, changed, onChange };
  useEffect(() => {
    if (!enabled) return;
    setStopped(false);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    let round = 0;
    const wait = () => Math.min(capMs, firstMs * 1.15 ** round) * (0.85 + Math.random() * 0.3);
    const ask = async () => {
      round++;
      if (typeof document === 'undefined' || !document.hidden) {
        try {
          const value = await cbs.current.read(AbortSignal.timeout(8000));
          if (!done && cbs.current.changed(value)) { done = true; cbs.current.onChange(value); return; }
        } catch { /* A lost connection is normal on a phone; the next round tries again. */ }
      }
      if (done) return;
      if (round >= maxRounds) { setStopped(true); return; }
      timer = setTimeout(ask, wait());
    };
    timer = setTimeout(ask, wait());
    return () => { done = true; if (timer) clearTimeout(timer); };
  }, [enabled, run, firstMs, capMs, maxRounds]);
  const checkNow = useCallback(() => setRun((n) => n + 1), []);
  return { stopped, checkNow };
}

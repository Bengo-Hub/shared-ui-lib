import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createLadderRunner,
  ladderSteps,
  normalizePaymentOptions,
  paymentOptionsUrl,
  pollDelayMs,
  showsManualStandalone,
  type LadderState,
  type PollResult,
  type Scheduler,
} from './payment-ladder.ts';

/** A fake clock: timers run only when advance() moves time past them. */
function fakeClock() {
  let now = 0;
  let seq = 0;
  const timers = new Map<number, { at: number; fn: () => void }>();
  const schedule: Scheduler = (fn, ms) => {
    const id = ++seq;
    timers.set(id, { at: now + ms, fn });
    return () => timers.delete(id);
  };
  const flush = async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  };
  const advance = async (ms: number) => {
    const end = now + ms;
    await flush();
    for (;;) {
      let nextId = -1;
      let nextAt = Infinity;
      for (const [id, t] of timers) if (t.at <= end && t.at < nextAt) { nextAt = t.at; nextId = id; }
      if (nextId < 0) break;
      const t = timers.get(nextId)!;
      timers.delete(nextId);
      now = t.at;
      t.fn();
      await flush();
    }
    now = end;
    await flush();
  };
  return { schedule, advance, flush, pending: () => timers.size };
}

test('poll delays back off 3, 5, 8 s and cap at 15 s', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 39].map((n) => pollDelayMs(n)), [3000, 5000, 8000, 13000, 15000, 15000, 15000]);
});

test('PayHero only: payhero is primary, the offline paybill and the manual code are the ladder', () => {
  const o = normalizePaymentOptions({ primary: ['payhero'], ladder: ['payhero_offline', 'mpesa_manual'], standalone: [] })!;
  assert.deepEqual(ladderSteps(o), ['payhero', 'payhero_offline', 'mpesa_manual']);
  assert.equal(showsManualStandalone(o), false);
});

test('the manual code is never primary and there is no ladder without an online gateway', () => {
  const o = normalizePaymentOptions({ primary: ['mpesa_manual'], ladder: ['payhero_offline'], standalone: [] })!;
  assert.deepEqual(o.primary, []);
  assert.deepEqual(o.ladder, []);
  assert.deepEqual(o.standalone, ['mpesa_manual']);
  assert.equal(normalizePaymentOptions('nope'), null);
  assert.equal(normalizePaymentOptions({ gateways: ['mpesa'] }), null);
});

test('payment options URL carries the context and the optional filters', () => {
  assert.equal(
    paymentOptionsUrl('https://books.example/', 'alpha', 'invoice', { currency: 'KES', intentId: 'i1' }),
    'https://books.example/api/v1/pay/alpha/payment-options?context=invoice&currency=KES&intent_id=i1',
  );
});

test('an initiate call that hangs times out after 10 s and offers the next step', async () => {
  const clock = fakeClock();
  let last = null as LadderState | null;
  let aborted = false;
  const r = createLadderRunner(['payhero', 'mpesa_manual'], {
    initiate: (_s, signal) => new Promise((_res, rej) => signal.addEventListener('abort', () => { aborted = true; rej(new Error('aborted')); })),
    poll: async () => 'pending',
    onState: (s) => { last = s; },
    schedule: clock.schedule,
  });
  r.start();
  await clock.advance(9_999);
  assert.equal(last!.phase, 'initiating');
  await clock.advance(1);
  assert.equal(aborted, true);
  assert.equal(last!.phase, 'step_failed');
  assert.equal(last!.error, 'timeout');
  assert.equal(last!.nextStep, 'mpesa_manual');
  r.stepDown();
  await clock.flush();
  assert.equal(last!.phase, 'manual');
});

test('after 60 s without confirmation the next option is offered while polling continues, and a late success settles once', async () => {
  const clock = fakeClock();
  let last = null as LadderState | null;
  let polls = 0;
  let settled = 0;
  let answer: PollResult = 'pending';
  const r = createLadderRunner(['mpesa', 'mpesa_manual'], {
    initiate: async () => {},
    poll: async () => { polls++; return answer; },
    onState: (s) => { last = s; },
    onSettled: () => { settled++; },
    schedule: clock.schedule,
  });
  r.start();
  await clock.advance(59_000);
  assert.equal(last!.offerNext, false);
  await clock.advance(1_000);
  assert.equal(last!.offerNext, true);
  const before = polls;
  r.stepDown();
  await clock.advance(15_000);
  assert.ok(polls > before, 'polling goes on after stepping down');
  answer = 'succeeded';
  await clock.advance(15_000);
  assert.equal(last!.phase, 'succeeded');
  r.markSettled();
  await clock.advance(60_000);
  assert.equal(settled, 1);
  assert.equal(clock.pending(), 0);
});

test('polling stops after 40 attempts and reports pending', async () => {
  const clock = fakeClock();
  let last = null as LadderState | null;
  let polls = 0;
  const r = createLadderRunner(['payhero_offline'], {
    initiate: async () => {},
    poll: async () => { polls++; return 'pending'; },
    onState: (s) => { last = s; },
    schedule: clock.schedule,
  });
  r.start();
  await clock.advance(24 * 60 * 60 * 1000);
  assert.equal(polls, 40);
  assert.equal(last!.phase, 'pending');
  assert.equal(clock.pending(), 0);
});

test('stop cancels every timer and no poll runs afterwards', async () => {
  const clock = fakeClock();
  let polls = 0;
  const states: string[] = [];
  const r = createLadderRunner(['mpesa'], {
    initiate: async () => {},
    poll: async () => { polls++; return 'pending'; },
    onState: (s) => states.push(s.phase),
    schedule: clock.schedule,
  });
  r.start();
  await clock.advance(3_000);
  assert.equal(polls, 1);
  const emitted = states.length;
  r.stop();
  await clock.advance(10 * 60 * 1000);
  assert.equal(polls, 1);
  assert.equal(states.length, emitted, 'nothing is emitted after stop');
  assert.equal(clock.pending(), 0);
});

test('a failed prompt offers the next step and the next step resumes polling', async () => {
  const clock = fakeClock();
  let last = null as LadderState | null;
  let answer: PollResult = 'failed';
  const started: string[] = [];
  const r = createLadderRunner(['payhero', 'payhero_offline'], {
    initiate: async (s) => { started.push(s); },
    poll: async () => answer,
    onState: (s) => { last = s; },
    schedule: clock.schedule,
  });
  r.start();
  await clock.advance(3_000);
  assert.equal(last!.phase, 'step_failed');
  assert.equal(last!.offerNext, true);
  answer = 'pending';
  r.stepDown();
  await clock.advance(5_000);
  assert.deepEqual(started, ['payhero', 'payhero_offline']);
  assert.equal(last!.phase, 'waiting');
  r.stop();
});

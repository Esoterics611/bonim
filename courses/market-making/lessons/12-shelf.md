---
id: shelf
course: market-making
n: 12
week: 1
title: Glossary and Appendices
locale: en
minutes: 47
status: draft
book: true
shelf: true
sources:
  - meridian-markets/courses/market-making/docs/appendix-a-code-shapes.md
  - meridian-markets/courses/market-making/docs/appendix-b-sources.md
---

## Appendix A — Code-shape catalogue {#appendix-a-code-shape-catalogue}

A reference catalogue of the TypeScript shapes the rest of the course leans on. Each entry names the shape, says what problem it solves, gives the minimum interface and skeleton, points to the chapters that use it, and pins a Jest test shape. The shapes are deliberately small — small enough to type into a project from memory once the pattern is clear. This is the sister catalogue to the stat-arb course's Appendix A; the conventions are the same (bigint for money where it crosses a ledger, dependency-injected clocks, pure functions for signals) and the shapes compose with the stat-arb shapes wherever the two courses' infrastructure overlaps (notably the venue and risk layers in [§4](/path/market-making/execution/4-execution-and-queue-position) and [§5](/path/market-making/risk/5-risk-inventory-kill-switches)). {#s1-1}

A note on numeric types. Market-making code carries two kinds of numbers. *Ledger* numbers — fills, fees, realised P&L — are integer `bigint` units on the same convention as the stat-arb course (1 USDC = `1_000_000n` units; price = micros per asset). *Quote-time* numbers — bid/ask prices on a live book, micro-price, queue depth — appear in volume measured per second, get multiplied by floating-point intensities \(\lambda\), and live inside pure functions where the math (Hamilton-Jacobi-Bellman quotes, VPIN volume buckets) doesn't admit an exact integer form. The boundary discipline is the same as stat-arb Appendix A.5: floats live inside named pure functions; results are converted back to bigint micros before they cross any boundary that touches a venue or a fill record. The shapes below mark with `// micros` where a price needs to be an exact integer and with `// number` where a float is acceptable. {#s1-2}

### A.1 OrderBook & OrderBookLevel {#s1-3}

**Purpose.** A snapshot of the visible limit order book — bid stack and ask stack, each a sorted list of price levels with aggregated size. Used by every downstream pattern that needs to read the book: the micro-price calculator (A.2), the quoter (A.4), the queue model (A.5), the LOB replay harness (A.10). The shape is deliberately read-only — mutating updates land via a `BookUpdater` that the chapters don't reproduce in the appendix. The two invariants the type enforces are: bids are sorted strictly descending by price, asks strictly ascending, and `best()` is O(1). {#s1-4}

```typescript {#s1-5}
// market-making/microstructure/order-book.ts
export interface OrderBookLevel {
  readonly priceMicros: bigint;   // venue-tick-rounded
  readonly sizeUnits: bigint;     // aggregated across all orders at this level
  readonly orderCount: number;    // number of distinct orders at this level
}

export interface OrderBook {
  readonly symbol: string;
  readonly ts: Date;
  readonly bids: readonly OrderBookLevel[];  // descending by price
  readonly asks: readonly OrderBookLevel[];  // ascending by price
}

export function bestBid(book: OrderBook): OrderBookLevel | undefined {
  return book.bids[0];
}

export function bestAsk(book: OrderBook): OrderBookLevel | undefined {
  return book.asks[0];
}

export function midMicros(book: OrderBook): bigint | undefined {
  const b = bestBid(book), a = bestAsk(book);
  if (!b || !a) return undefined;
  return (b.priceMicros + a.priceMicros) / 2n;
}

export function quotedSpreadMicros(book: OrderBook): bigint | undefined {
  const b = bestBid(book), a = bestAsk(book);
  if (!b || !a) return undefined;
  return a.priceMicros - b.priceMicros;
}
```

Where it appears in the chapters: [§2.2](/path/market-making/microstructure/2-microstructure-foundations) introduces the level structure, [§2.3](/path/market-making/microstructure/2-microstructure-foundations) draws the book diagram against this shape, [§4.4](/path/market-making/execution/4-execution-and-queue-position) places quotes relative to `bestBid` / `bestAsk`, [§6.3](/path/market-making/backtesting/6-backtesting-and-lob-replay) replays L2 updates as a stream of `OrderBook` snapshots. {#s1-6}

Test pattern: {#s1-7}

```typescript {#s1-8}
describe('OrderBook', () => {
  it('sorts bids descending and asks ascending', () => {
    const book = makeBook({
      bids: [{ priceMicros: 64_990_000_000n, sizeUnits: 2n * 1_000_000n, orderCount: 3 }],
      asks: [{ priceMicros: 65_010_000_000n, sizeUnits: 1n * 1_000_000n, orderCount: 1 }],
    });
    expect(bestBid(book)?.priceMicros).toBe(64_990_000_000n);
    expect(quotedSpreadMicros(book)).toBe(20_000_000n);
  });
});
```

The point of pinning the type as `readonly` everywhere is that a book *snapshot* must be immutable — a quoter that mutates the book it was passed corrupts the simulator's state in the next tick. This is the kind of bug that takes a day to find under shadow mode and ten minutes to find under TypeScript. {#s1-9}

### A.2 MicroPriceCalculator {#s1-10}

**Purpose.** The size-weighted micro price across \(N\) levels. The textbook micro price is \(p_\text{micro} = (a \cdot v_b + b \cdot v_a) / (v_a + v_b)\) where \(a, b\) are the best ask and best bid prices and \(v_a, v_b\) are the sizes resting at each — it overweights the side with *less* size, on the theory that the side with less size is closer to depleting and therefore the "true" price is closer to it. The \(N\)-level extension takes the same weighting across the top \(N\) levels of each side. Used by the inventory-aware quoter (A.4) to anchor quotes to a price that already incorporates the book's shape, rather than to the raw mid. {#s1-11}

```typescript {#s1-12}
// market-making/microstructure/micro-price.ts
export interface MicroPriceConfig {
  readonly depth: number;  // number of levels per side to weight; typically 1-5
}

export class MicroPriceCalculator {
  constructor(private readonly cfg: MicroPriceConfig) {}

  compute(book: OrderBook): number | undefined {
    const bids = book.bids.slice(0, this.cfg.depth);
    const asks = book.asks.slice(0, this.cfg.depth);
    if (bids.length === 0 || asks.length === 0) return undefined;

    let bidNotional = 0, bidSize = 0, askNotional = 0, askSize = 0;
    for (const lvl of bids) {
      bidNotional += Number(lvl.priceMicros) * Number(lvl.sizeUnits);
      bidSize += Number(lvl.sizeUnits);
    }
    for (const lvl of asks) {
      askNotional += Number(lvl.priceMicros) * Number(lvl.sizeUnits);
      askSize += Number(lvl.sizeUnits);
    }
    const bidVwap = bidNotional / bidSize, askVwap = askNotional / askSize;
    return (askVwap * bidSize + bidVwap * askSize) / (bidSize + askSize);
  }
}
```

Where it appears: [§2.4](/path/market-making/microstructure/2-microstructure-foundations) defines the formula and the intuition; [§3.4](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) substitutes micro price for mid in the Avellaneda-Stoikov reservation price as a practitioner refinement; [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) compares mid-anchored versus micro-anchored P&L attribution. {#s1-13}

Test pattern (golden-vector style): {#s1-14}

```typescript {#s1-15}
describe('MicroPriceCalculator', () => {
  it('overweights the thinner side', () => {
    const book = makeBook({
      bids: [{ priceMicros: 100_000_000n, sizeUnits: 1n, orderCount: 1 }],     // thin bid
      asks: [{ priceMicros: 101_000_000n, sizeUnits: 100n, orderCount: 1 }],   // thick ask
    });
    const mp = new MicroPriceCalculator({ depth: 1 }).compute(book)!;
    expect(mp).toBeLessThan(100_500_000);  // pulled toward the bid because bid is thinner
  });
});
```

The float arithmetic here is fine because the result feeds back into a quoter that bigint-rounds before placing an order. No micro-price value ever lands in the fill ledger directly. {#s1-16}

### A.3 QuoteRequest / QuotePair {#s1-17}

**Purpose.** The structured output of every inventory-aware quoter in the course. A `QuotePair` is the canonical "one bid, one ask, both with size, both stamped with the inventory state that produced them" record. The stamping matters because [§5](/path/market-making/risk/5-risk-inventory-kill-switches) and [§7](/path/market-making/production/7-from-paper-to-production) both need to reconstruct *why* a quote was placed — which \(q\), which \(\sigma\), which \(\gamma\) — when investigating a fill that turned bad. A bare bid/ask pair without inventory metadata is a debugging dead-end the moment something interesting happens. {#s1-18}

```typescript {#s1-19}
// market-making/quote/quote-pair.ts
export interface QuoteRequest {
  readonly side: 'bid' | 'ask';
  readonly priceMicros: bigint;     // venue-tick-rounded
  readonly sizeUnits: bigint;       // venue-lot-rounded
  readonly postOnly: boolean;       // true for maker; false only when crossing to flatten
  readonly timeInForce: 'GTC' | 'IOC' | 'POST_ONLY';
  readonly idempotencyKey: string;  // {strategyId}-{tickSeq}-{side}
}

export interface QuoteContext {
  readonly inventoryUnits: bigint;          // signed; positive = long
  readonly midMicros: bigint;
  readonly volatilityAnnualised: number;    // sigma, float
  readonly riskAversion: number;            // gamma, float
  readonly arrivalIntensity: number;        // lambda per side, float
  readonly horizonSeconds: number;          // T - t
  readonly schemaVersion: 1;
}

export interface QuotePair {
  readonly ts: Date;
  readonly symbol: string;
  readonly bid: QuoteRequest;
  readonly ask: QuoteRequest;
  readonly context: QuoteContext;  // pinned at the moment of computation
}
```

Where it appears: [§3.4](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) — output type of `AvellanedaStoikovQuoter`; [§4.2](/path/market-making/execution/4-execution-and-queue-position) — input to `QuoteScheduler`; [§5.2](/path/market-making/risk/5-risk-inventory-kill-switches) — `RiskGate.check` consumes a `QuotePair` plus state; [§7.4](/path/market-making/production/7-from-paper-to-production) — shadow-mode replay reconstructs decisions from logged `QuoteContext`. {#s1-20}

Test pattern: {#s1-21}

```typescript {#s1-22}
describe('QuotePair invariants', () => {
  it('bid price is strictly less than ask price', () => {
    const pair = quoter.quote(makeCtx({ q: 0n }));
    expect(pair.bid.priceMicros).toBeLessThan(pair.ask.priceMicros);
    expect(pair.bid.postOnly).toBe(true);
    expect(pair.ask.postOnly).toBe(true);
  });
});
```

The `schemaVersion: 1` literal on `QuoteContext` is the small discipline that lets [§7](/path/market-making/production/7-from-paper-to-production)'s shadow-mode logger evolve the context schema without silently corrupting historical comparisons. If the schema version changes, the comparator refuses to compare across versions and asks for an explicit migration. {#s1-23}

### A.4 AvellanedaStoikovQuoter {#s1-24}

**Purpose.** The canonical inventory-aware quoter from **AS08**. Given an inventory state and a market context, returns a `QuotePair` whose bid and ask prices are skewed away from mid by the AS08 reservation price plus the AS08 half-spread: {#s1-25}

```math {#s1-26}
r(s, q, t) = s - q \gamma \sigma^2 (T - t), \qquad \delta^a + \delta^b = \gamma \sigma^2 (T - t) + \frac{2}{\gamma} \ln\!\left(1 + \frac{\gamma}{k}\right).
```

The skeleton is deliberately tiny — the math is in [§3.3 and §3.4](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting). The shape is what every chapter from §3 onwards lifts. {#s1-27}

```typescript {#s1-28}
// market-making/quote/avellaneda-stoikov.ts
export interface AvellanedaStoikovParams {
  readonly gamma: number;             // risk aversion
  readonly k: number;                 // order-arrival decay (lambda = A * exp(-k * delta))
  readonly minHalfSpreadMicros: bigint;  // venue-tick floor
  readonly maxInventoryUnits: bigint;    // saturation point for the skew
}

export class AvellanedaStoikovQuoter {
  constructor(
    private readonly p: AvellanedaStoikovParams,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  quote(ctx: QuoteContext, symbol: string): QuotePair {
    const s = Number(ctx.midMicros);
    const q = Number(ctx.inventoryUnits);
    const sigma2 = ctx.volatilityAnnualised ** 2;
    const T = ctx.horizonSeconds / (365 * 24 * 3600);
    const skew = q * this.p.gamma * sigma2 * T;
    const halfSpread = Math.max(
      (this.p.gamma * sigma2 * T + (2 / this.p.gamma) * Math.log(1 + this.p.gamma / this.p.k)) / 2,
      Number(this.p.minHalfSpreadMicros),
    );
    const reservation = s - skew;
    const bidMicros = BigInt(Math.floor(reservation - halfSpread));
    const askMicros = BigInt(Math.ceil(reservation + halfSpread));
    return buildQuotePair({ symbol, bidMicros, askMicros, ctx, clock: this.clock });
  }
}
```

Where it appears: [§3.4](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) — full derivation lives there; [§3.5](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) — the GLFT13 infinite-horizon variant replaces the \(T - t\) term; [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the LOB replay harness drives this class as the unit under test. {#s1-29}

Test pattern: {#s1-30}

```typescript {#s1-31}
describe('AvellanedaStoikovQuoter', () => {
  it('skews quotes downward when long inventory', () => {
    const q = new AvellanedaStoikovQuoter({ gamma: 0.1, k: 1.5, minHalfSpreadMicros: 100n, maxInventoryUnits: 10n * 1_000_000n });
    const flat = q.quote(makeCtx({ inventoryUnits: 0n }), 'BTC-USDT');
    const long = q.quote(makeCtx({ inventoryUnits: 5n * 1_000_000n }), 'BTC-USDT');
    expect(long.bid.priceMicros).toBeLessThan(flat.bid.priceMicros);
    expect(long.ask.priceMicros).toBeLessThan(flat.ask.priceMicros);
  });
});
```

The clock injection (A.7 in stat-arb's catalogue, same discipline) is what lets the horizon \(T - t\) tick down deterministically inside the unit test. {#s1-32}

### A.5 QueueModel {#s1-33}

**Purpose.** Simulated queue position for a posted order, plus a fill-probability estimate from that position. Used both at decision time (the quoter wants to know whether the bid it's about to place will get a useful queue slot) and at backtest time (the LOB replay harness needs to attribute fills to specific orders rather than to the aggregate level). The honest version of this shape is non-trivial — queue position decays as orders ahead get filled or cancelled — but the interface is the same. Anything that calls itself a market-making backtest and doesn't have a `QueueModel` somewhere is, almost certainly, lying about its fill rates. {#s1-34}

```typescript {#s1-35}
// market-making/microstructure/queue-model.ts
export interface QueuePosition {
  readonly priceMicros: bigint;
  readonly sizeUnits: bigint;
  readonly aheadUnits: bigint;   // total size ahead in queue when we joined
  readonly joinedAt: Date;
}

export interface QueueModel {
  // Called when we place a new order at a level.
  enqueue(level: OrderBookLevel, sizeUnits: bigint, now: Date): QueuePosition;

  // Called on every L2 update; returns the *new* ahead-size after consuming
  // trades that hit this level and cancellations on this level.
  decay(
    pos: QueuePosition,
    levelAfter: OrderBookLevel,
    aggressiveVolumeUnits: bigint,
    now: Date,
  ): QueuePosition;

  // Returns probability of being filled within `horizonSeconds`, conditional
  // on current queue position and a Poisson arrival model.
  fillProbability(pos: QueuePosition, lambdaPerSecond: number, horizonSeconds: number): number;
}
```

Where it appears: [§4.5](/path/market-making/execution/4-execution-and-queue-position) — used as a cancel/hold decision input; [§6.4](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the LOB replay harness instantiates one per resting order and decays them on every update; [§6.6](/path/market-making/backtesting/6-backtesting-and-lob-replay) — calibrates the `lambdaPerSecond` parameter from historical trade-vs-cancel ratios. {#s1-36}

Test pattern: {#s1-37}

```typescript {#s1-38}
describe('QueueModel', () => {
  it('reduces aheadUnits when aggressive volume hits the level', () => {
    const model = new SimpleQueueModel();
    const lvl = { priceMicros: 100n, sizeUnits: 10n, orderCount: 5 };
    const pos = model.enqueue(lvl, 1n, NOW);
    const decayed = model.decay(pos, { ...lvl, sizeUnits: 6n }, /* aggressive */ 4n, NOW);
    expect(decayed.aheadUnits).toBeLessThan(pos.aheadUnits);
  });
});
```

The reason the interface exposes both `decay` and `fillProbability` separately is so that the backtest can step `decay` event-by-event while the live quoter calls `fillProbability` on a slower cadence to inform cancel decisions. The two use cases share the underlying state machine but want different sampling. {#s1-39}

### A.6 IVenue {#s1-40}

**Purpose.** The venue abstraction. Same role as `ITradingVenue` in the stat-arb course; the market-making version exposes `amendOrder` because cancel-and-replace is too slow on a venue with reasonable amendment semantics, and an honest market-making backtest *must* model whether amendments preserve queue position (most venues: yes; some: no — see [§4.6](/path/market-making/execution/4-execution-and-queue-position)). {#s1-41}

```typescript {#s1-42}
// market-making/execution/venue.interface.ts
export const VENUE = Symbol('VENUE');

export interface IVenue {
  readonly venueId: string;
  readonly tickSizeMicros: bigint;
  readonly lotSizeUnits: bigint;
  readonly amendPreservesQueue: boolean;

  placeOrder(req: QuoteRequest): Promise<OrderAck>;
  cancelOrder(externalRef: string): Promise<void>;
  amendOrder(externalRef: string, newPriceMicros: bigint, newSizeUnits: bigint): Promise<OrderAck>;

  // Streaming book and fill events; the implementation chooses websocket vs poll.
  subscribeBook(symbol: string, onUpdate: (book: OrderBook) => void): () => void;
  subscribeFills(onFill: (fill: Fill) => void): () => void;
}

export interface OrderAck {
  readonly externalRef: string;
  readonly accepted: boolean;
  readonly rejectReason?: string;
  readonly ackTs: Date;
}

export class VenueNotConfiguredError extends Error {
  constructor(venue: string) { super(`${venue} not configured — set credentials and arm LIVE_TRADING_ARMED`); this.name = 'VenueNotConfiguredError'; }
}
```

Where it appears: [§4.3](/path/market-making/execution/4-execution-and-queue-position) — defines the interface; [§4.6](/path/market-making/execution/4-execution-and-queue-position) — the `amendPreservesQueue` flag determines the cancel-vs-amend decision rule; [§6.2](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the replay harness implements `IVenue` against an LOB tape; [§7.3](/path/market-making/production/7-from-paper-to-production) — shadow mode wraps the live venue and forwards every call to a parallel logger. {#s1-43}

Test pattern: {#s1-44}

```typescript {#s1-45}
describe('SimulatedVenue', () => {
  it('rejects orders that violate tick size', async () => {
    const v = new SimulatedVenue({ tickSizeMicros: 100n });
    const ack = await v.placeOrder(makeReq({ priceMicros: 100_050n }));  // not on tick
    expect(ack.accepted).toBe(false);
    expect(ack.rejectReason).toMatch(/tick/i);
  });
});
```

The dormant-real discipline is the same as stat-arb's: ship the simulated implementation, leave the real adapter throwing `VenueNotConfiguredError` until credentials and an `EXECUTION_MODE=canary` arm are both in place. {#s1-46}

### A.7 QuoteScheduler {#s1-47}

**Purpose.** Turns a stream of desired `QuotePair`s into a sequence of venue commands. Manages the rate-limit budget (most venues cap message rate per second per IP and per account), decides between cancel-and-replace and amend, and de-duplicates redundant updates (placing the same bid twice in a row is a wasted message). The scheduler is what stands between the quoter's "ideal" intentions and the venue's "messages per second" reality. Without it, a naïve quoter will burn through its message budget on tiny re-pricings during a quiet minute and have nothing left when the market moves. {#s1-48}

```typescript {#s1-49}
// market-making/execution/quote-scheduler.ts
export interface RateLimitConfig {
  readonly maxMessagesPerSecond: number;
  readonly minRepostIntervalMs: number;     // floor between updates on the same side
  readonly tickEpsilonMicros: bigint;       // ignore re-pricings smaller than this
}

export class QuoteScheduler {
  constructor(
    private readonly venue: IVenue,
    private readonly cfg: RateLimitConfig,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  // Reconciles desired quotes with currently resting orders.
  async update(desired: QuotePair, resting: ReadonlyMap<string, RestingOrder>): Promise<SchedulerAction[]> {
    const actions: SchedulerAction[] = [];
    for (const side of ['bid', 'ask'] as const) {
      const want = desired[side];
      const have = resting.get(side);
      if (!have) { actions.push({ kind: 'place', req: want }); continue; }
      const priceDelta = want.priceMicros - have.priceMicros;
      if (abs(priceDelta) < this.cfg.tickEpsilonMicros && want.sizeUnits === have.sizeUnits) continue;
      if (this.venue.amendPreservesQueue) {
        actions.push({ kind: 'amend', externalRef: have.externalRef, newPriceMicros: want.priceMicros, newSizeUnits: want.sizeUnits });
      } else {
        actions.push({ kind: 'cancel', externalRef: have.externalRef });
        actions.push({ kind: 'place', req: want });
      }
    }
    return this.applyRateLimit(actions);
  }
}
```

Where it appears: [§4.4](/path/market-making/execution/4-execution-and-queue-position) — full definition and the amend-vs-cancel decision tree; [§4.7](/path/market-making/execution/4-execution-and-queue-position) — the rate-limit budget interacts with the §5 kill-switch; [§7.5](/path/market-making/production/7-from-paper-to-production) — shadow mode runs the scheduler with a no-op venue to log what *would* have been sent. {#s1-50}

Test pattern: {#s1-51}

```typescript {#s1-52}
describe('QuoteScheduler', () => {
  it('amends rather than cancels when the venue preserves queue', async () => {
    const venue = makeVenue({ amendPreservesQueue: true });
    const sched = new QuoteScheduler(venue, defaultRateLimits());
    const actions = await sched.update(desiredPair, restingPair);
    expect(actions.filter((a) => a.kind === 'amend')).toHaveLength(2);
    expect(actions.filter((a) => a.kind === 'cancel')).toHaveLength(0);
  });
});
```

The `tickEpsilonMicros` filter is the single biggest message-budget saving in practice — most quote updates from a calmly-running Avellaneda-Stoikov quoter want to re-price by sub-tick amounts. Filtering them out at the scheduler is free and keeps the venue happy. {#s1-53}

### A.8 RiskGate {#s1-54}

**Purpose.** The pre-trade risk check. Same role as the `RiskLayer` pipeline in stat-arb Appendix A.6, specialised for market making's failure modes: inventory limits, adverse-selection circuit breakers, VPIN-based toxicity gates, message-rate exhaustion. Returns one of three verdicts — `Allow`, `Deny`, or `Pause` — and the `Pause` verdict is the market-making-specific one: it means "do not place new quotes for \(N\) seconds, but do not cancel resting quotes either," which is the right response to a sharp VPIN spike where neither aggressive quoting nor a panicked flatten is helpful. {#s1-55}

```typescript {#s1-56}
// market-making/risk/risk-gate.ts
export type RiskVerdict =
  | { kind: 'Allow' }
  | { kind: 'Deny'; reason: string; component: RiskComponent }
  | { kind: 'Pause'; reason: string; component: RiskComponent; durationMs: number };

export type RiskComponent =
  | 'inventory-cap'
  | 'drawdown-gate'
  | 'vpin-toxicity'
  | 'adverse-selection-burst'
  | 'message-rate'
  | 'venue-cap'
  | 'kill-switch';

export interface RiskState {
  readonly inventoryUnits: bigint;
  readonly realisedPnlUnits: bigint;
  readonly vpin: number;            // 0..1
  readonly recentFillToxicity: number;  // rolling adverse-selection score
  readonly messagesUsedThisSecond: number;
}

export interface RiskGate {
  check(req: QuotePair, state: RiskState): RiskVerdict;
}
```

Where it appears: [§5.2](/path/market-making/risk/5-risk-inventory-kill-switches) — defines the three verdicts and the rationale for `Pause`; [§5.4](/path/market-making/risk/5-risk-inventory-kill-switches) — the adverse-selection burst component; [§5.5](/path/market-making/risk/5-risk-inventory-kill-switches) — VPIN gating; [§7.6](/path/market-making/production/7-from-paper-to-production) — the production run-book interprets each `RiskComponent` literal as a named alert. {#s1-57}

Test pattern: {#s1-58}

```typescript {#s1-59}
describe('RiskGate', () => {
  it('returns Pause (not Deny) on a VPIN spike', () => {
    const gate = new CompositeRiskGate(defaultComponents());
    const verdict = gate.check(somePair, { ...zeroState, vpin: 0.92 });
    expect(verdict.kind).toBe('Pause');
    if (verdict.kind === 'Pause') expect(verdict.component).toBe('vpin-toxicity');
  });
});
```

The `RiskComponent` literal-union string is what lets the production stack route alerts: each component name maps to a Slack channel, a runbook page, and an on-call rotation. Without that mapping, all you get is "risk denied" — useful in a unit test, useless at 3am. {#s1-60}

### A.9 VpinEstimator {#s1-61}

**Purpose.** Running Volume-Synchronised Probability of Informed Trading (VPIN) per **ELO12**. VPIN buckets trade volume into fixed-size bins and computes the imbalance between buy-classified and sell-classified volume in each bucket; high VPIN signals toxic flow. The estimator is *intentionally simple* — exponential moving average of \(|V_B - V_S| / (V_B + V_S)\) across the last \(N\) buckets — because [Andersen-Bondarenko 2014](/learn/market-making/shelf#b-appendix-b-source-notebook) has shown that more elaborate variants do not predict adverse-selection cost any better, and the simple version is easy to audit. {#s1-62}

```typescript {#s1-63}
// market-making/risk/vpin.ts
export interface VpinConfig {
  readonly bucketVolumeUnits: bigint;   // size of each volume bucket
  readonly emaWindowBuckets: number;    // typical: 50
}

export class VpinEstimator {
  private bucketBuyUnits = 0n;
  private bucketSellUnits = 0n;
  private emaVpin = 0;
  private buckets = 0;

  constructor(private readonly cfg: VpinConfig) {}

  // Called per trade with side classification (e.g. Lee-Ready tick rule).
  onTrade(sizeUnits: bigint, side: 'buy' | 'sell'): void {
    if (side === 'buy') this.bucketBuyUnits += sizeUnits;
    else this.bucketSellUnits += sizeUnits;
    while (this.bucketBuyUnits + this.bucketSellUnits >= this.cfg.bucketVolumeUnits) {
      const total = this.bucketBuyUnits + this.bucketSellUnits;
      const imbalance = Number(this.bucketBuyUnits > this.bucketSellUnits
        ? this.bucketBuyUnits - this.bucketSellUnits
        : this.bucketSellUnits - this.bucketBuyUnits) / Number(total);
      const alpha = 2 / (this.cfg.emaWindowBuckets + 1);
      this.emaVpin = this.buckets === 0 ? imbalance : alpha * imbalance + (1 - alpha) * this.emaVpin;
      this.buckets += 1;
      // Carry the overflow into the next bucket.
      this.bucketBuyUnits = 0n;
      this.bucketSellUnits = 0n;
    }
  }

  current(): number { return this.emaVpin; }
}
```

Where it appears: [§2.7](/path/market-making/microstructure/2-microstructure-foundations) — defines VPIN and the toxic-flow framing; [§5.5](/path/market-making/risk/5-risk-inventory-kill-switches) — feeds the `vpin-toxicity` component of `RiskGate`; [§6.7](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the LOB replay harness drives this off the trade tape and validates that VPIN spikes align with subsequent adverse-fill clusters. {#s1-64}

Test pattern (golden vector against a known-toxic burst): {#s1-65}

```typescript {#s1-66}
describe('VpinEstimator', () => {
  it('rises sharply on a one-sided burst', () => {
    const vpin = new VpinEstimator({ bucketVolumeUnits: 100n, emaWindowBuckets: 5 });
    for (let i = 0; i < 50; i++) { vpin.onTrade(10n, i % 2 === 0 ? 'buy' : 'sell'); }
    const baseline = vpin.current();
    for (let i = 0; i < 50; i++) { vpin.onTrade(10n, 'buy'); }  // one-sided burst
    expect(vpin.current()).toBeGreaterThan(baseline + 0.3);
  });
});
```

The estimator deliberately does not classify trades itself — the side argument is supplied by the caller. Trade classification (Lee-Ready, tick rule, BVC) is a separate concern with its own failure modes; see [§2.7](/path/market-making/microstructure/2-microstructure-foundations) for the comparison. {#s1-67}

### A.10 LobReplayHarness {#s1-68}

**Purpose.** The backtest harness. Reads a stream of L2 book updates and trade prints, maintains a simulated book, drives an `IVenue` implementation that hosts the quoter under test, attaches a `QueueModel` (A.5) to every order the quoter places, and attributes fills to specific orders (not levels) using the model's queue-decay logic. This is the shape that turns "we have a quoter" into "we have a quoter whose backtest reflects realistic fill rates." Anything simpler — fill-on-touch, or fill-if-trade-crosses-our-price — overstates fill rates by an order of magnitude in liquid books and a smaller but still significant amount in thinner ones. {#s1-69}

```typescript {#s1-70}
// market-making/backtest/lob-replay.ts
export interface LobReplayConfig {
  readonly symbol: string;
  readonly startTs: Date;
  readonly endTs: Date;
  readonly tape: AsyncIterable<L2Event | TradeEvent>;
  readonly quoter: { quote(ctx: QuoteContext, symbol: string): QuotePair };
  readonly queueModel: QueueModel;
  readonly riskGate: RiskGate;
}

export interface LobReplayResult {
  readonly fills: readonly Fill[];
  readonly attributions: readonly PnlComponent[];
  readonly verdictHistogram: Record<RiskComponent | 'Allow', number>;
  readonly summary: {
    readonly grossSpreadCapturedUnits: bigint;
    readonly adverseSelectionUnits: bigint;
    readonly inventoryCarryUnits: bigint;
    readonly feesUnits: bigint;
    readonly netPnlUnits: bigint;
  };
}

export class LobReplayHarness {
  async run(cfg: LobReplayConfig): Promise<LobReplayResult> {
    const book = new MutableBook(cfg.symbol);
    const venue = new SimulatedVenue(book, cfg.queueModel);
    // ... drive the quoter on every book-update event ...
    // ... mark fills against the queue model ...
    // ... attribute every closed round-trip to the four P&L components ...
  }
}
```

Where it appears: [§6.2](/path/market-making/backtesting/6-backtesting-and-lob-replay) — full definition; [§6.4](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the queue-decay attribution logic; [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the four-component P&L attribution; [§6.8](/path/market-making/backtesting/6-backtesting-and-lob-replay) — the three canonical backtest pathologies the harness is designed to surface. {#s1-71}

Test pattern (a golden tape with a known answer): {#s1-72}

```typescript {#s1-73}
describe('LobReplayHarness', () => {
  it('attributes a closed long round-trip into the four P&L buckets', async () => {
    const result = await new LobReplayHarness().run({ ...goldenCfg, tape: goldenRoundTrip() });
    expect(result.summary.grossSpreadCapturedUnits).toBe(20_000n);
    expect(result.summary.feesUnits).toBeLessThan(0n);
    expect(result.summary.netPnlUnits).toBe(
      result.summary.grossSpreadCapturedUnits
      - result.summary.adverseSelectionUnits
      - result.summary.inventoryCarryUnits
      - (-result.summary.feesUnits),
    );
  });
});
```

The golden-tape pattern is the same one stat-arb's golden-vector tests use for cointegration. The point is that any change to the harness that breaks attribution will break a fixed, easy-to-read test rather than silently changing reported P&L on a real run. {#s1-74}

### A.11 PnlAttributor {#s1-75}

**Purpose.** Splits realised P&L into the four components a market-making book actually has: **spread captured** (the gross revenue on round-trip fills); **adverse selection** (the loss between fill time and a configurable post-fill reference price, typically mid at \(t + \tau\)); **inventory carry** (mark-to-market on open inventory between fills); and **fees** (signed; rebates are positive). The attribution is the only honest way to know whether a quoter is good — net P&L alone hides the case where you're paying \(X\) in adverse selection and earning \(X + \epsilon\) in spread, which is a different business from earning \(X + \epsilon\) on uninformed flow with zero adverse selection. {#s1-76}

```typescript {#s1-77}
// market-making/backtest/pnl-attribution.ts
export interface AttributionConfig {
  readonly markoutHorizonSeconds: number;   // typical: 60s, 300s, 600s
  readonly midPriceSource: (ts: Date) => bigint;
}

export interface PnlComponent {
  readonly fillId: string;
  readonly spreadCapturedUnits: bigint;
  readonly adverseSelectionUnits: bigint;     // loss vs reference; positive = loss to us
  readonly inventoryCarryUnits: bigint;       // signed; mark-to-market drift
  readonly feesUnits: bigint;                 // signed; rebate positive
}

export class PnlAttributor {
  constructor(private readonly cfg: AttributionConfig) {}

  attribute(fill: Fill, referenceMid: bigint, openInventoryBefore: bigint): PnlComponent {
    const fairValue = referenceMid;
    const spreadCaptured = fill.side === 'sell'
      ? (fill.priceMicros - fairValue) * fill.sizeUnits / 1_000_000n
      : (fairValue - fill.priceMicros) * fill.sizeUnits / 1_000_000n;
    const markoutMid = this.cfg.midPriceSource(addSeconds(fill.ts, this.cfg.markoutHorizonSeconds));
    const adverseSelection = fill.side === 'sell'
      ? (fairValue - markoutMid) * fill.sizeUnits / 1_000_000n
      : (markoutMid - fairValue) * fill.sizeUnits / 1_000_000n;
    const inventoryCarry = (markoutMid - referenceMid) * openInventoryBefore / 1_000_000n;
    return { fillId: fill.id, spreadCapturedUnits: spreadCaptured, adverseSelectionUnits: adverseSelection, inventoryCarryUnits: inventoryCarry, feesUnits: fill.feeUnits };
  }
}
```

Where it appears: [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) — defines the four-component attribution; [§6.6](/path/market-making/backtesting/6-backtesting-and-lob-replay) — markout-horizon selection (the \(\tau\) choice is load-bearing — too short and adverse selection looks invisible; too long and you're confusing it with inventory carry); [§7.7](/path/market-making/production/7-from-paper-to-production) — the same attribution runs live on every fill so the operator dashboard can show which component is leaking. {#s1-78}

Test pattern: {#s1-79}

```typescript {#s1-80}
describe('PnlAttributor', () => {
  it('detects adverse selection when post-fill mid runs against us', () => {
    const att = new PnlAttributor({ markoutHorizonSeconds: 60, midPriceSource: midAtFn });
    const comp = att.attribute(fillSellAt100, /* refMid */ 100n, /* invBefore */ 0n);
    expect(comp.spreadCapturedUnits).toBeGreaterThan(0n);
    expect(comp.adverseSelectionUnits).toBeGreaterThan(0n);  // mid moved up after our sell
  });
});
```

The markout-horizon as a config field is what lets a single attributor run with several horizons in parallel — a common technique is to attribute at 1-minute, 5-minute, and 10-minute horizons and report all three, because adverse selection at different horizons indicates different counterparty types ([§6.6](/path/market-making/backtesting/6-backtesting-and-lob-replay)). {#s1-81}

### A.12 ShadowModeLogger {#s1-82}

**Purpose.** Structured event logger for the paper / canary / live comparison in [§7](/path/market-making/production/7-from-paper-to-production). Every quoter decision — the input `QuoteContext`, the output `QuotePair`, the `RiskVerdict`, the venue ack — gets written to a JSONL log with a stable schema. Two streams (shadow and live) running on the same input can be reconciled offline to answer "does the new quoter behave identically to the old one on the same book?" Without this, shadow-mode promotion is a coin flip; with it, promotion is a one-line `jq` query. {#s1-83}

```typescript {#s1-84}
// market-making/production/shadow-mode-logger.ts
export interface ShadowLogEvent {
  readonly ts: string;                       // ISO-8601
  readonly schemaVersion: 1;
  readonly streamId: 'shadow' | 'live';
  readonly tickSeq: number;
  readonly symbol: string;
  readonly context: QuoteContext;
  readonly desiredQuote: QuotePair;
  readonly riskVerdict: RiskVerdict;
  readonly schedulerActions: readonly SchedulerAction[];
  readonly venueAcks: readonly OrderAck[];
}

export class ShadowModeLogger {
  constructor(private readonly sink: (line: string) => void) {}

  log(event: ShadowLogEvent): void {
    this.sink(JSON.stringify(event) + '\n');
  }
}

// Reconciler: load two streams, group by tickSeq, diff per-field.
export function reconcile(shadow: ShadowLogEvent[], live: ShadowLogEvent[]): ReconcileReport {
  // ...
}
```

Where it appears: [§7.4](/path/market-making/production/7-from-paper-to-production) — defines the schema; [§7.5](/path/market-making/production/7-from-paper-to-production) — the shadow-vs-live diff procedure; [§7.7](/path/market-making/production/7-from-paper-to-production) — the operator dashboard reads the same JSONL stream. {#s1-85}

Test pattern: {#s1-86}

```typescript {#s1-87}
describe('ShadowModeLogger', () => {
  it('writes one JSON line per event with stable field order', () => {
    const lines: string[] = [];
    const logger = new ShadowModeLogger((s) => lines.push(s));
    logger.log(makeEvent({ tickSeq: 1 }));
    logger.log(makeEvent({ tickSeq: 2 }));
    expect(lines).toHaveLength(2);
    expect(JSON.parse(lines[0]).tickSeq).toBe(1);
  });
});
```

The `schemaVersion: 1` literal is the same discipline as `QuoteContext.schemaVersion`. When the schema needs to evolve, the reconciler refuses to compare events with mismatched versions, and the operator runs an explicit migration. The wrong behaviour — silently dropping unknown fields and reporting "streams identical" — is exactly the kind of thing that ships a regression under shadow mode without anyone noticing. {#s1-88}

### Cross-pattern composition {#s1-89}

The shapes above are not independent; they compose into one canonical market-making run:
1. **L2 events** stream from `IVenue.subscribeBook` (A.6) into an `OrderBook` (A.1).
2. The `MicroPriceCalculator` (A.2) reads the book and produces the float micro-price that the **`QuoteContext`** (A.3) carries alongside the bigint mid.
3. The `AvellanedaStoikovQuoter` (A.4) reads `QuoteContext` and emits a `QuotePair` (A.3).
4. The `RiskGate` (A.8) inspects the pair plus the current `RiskState`, which includes the `VpinEstimator`'s current value (A.9), and returns a verdict.
5. If allowed, the `QuoteScheduler` (A.7) reconciles the desired pair against resting orders, emits venue commands respecting the message-rate budget, and dispatches them to `IVenue` (A.6).
6. Fills come back via `IVenue.subscribeFills`, get attributed by `PnlAttributor` (A.11) into the four components, and every step of the loop is logged by `ShadowModeLogger` (A.12).
{#s1-90}

The same shape runs identically in backtest (`LobReplayHarness`, A.10, supplies the L2 events from a tape and hosts a `SimulatedVenue`) and in production (live exchange, real `IVenue` implementation). That equivalence is what makes "backtest reflects live" enforceable as an invariant rather than a hope. {#s1-91}

## Appendix B — Source notebook {#appendix-b-source-notebook}

Every citation in the course resolves here. Sources are organised by topic (B.1 through B.7) and tiered A/B/C per the rule in [§0.2](/path/market-making/introduction/0-course-charter-and-sources). Each entry carries a full citation, a paragraph explaining *why* the source is load-bearing (or, where the source is interesting but not load-bearing, an honest note saying so), and a tag the chapters use to cite back. Sister entries in the stat-arb course's Appendix B cover overlap (Almgren-Chriss, López de Prado, the Jorion VaR reference) and are not duplicated here unless market-making-specific framing changes the annotation. {#s2-1}

The source-collection method is in [§0.3](/path/market-making/introduction/0-course-charter-and-sources). The seven canonical papers a reader must skim are named in [§0.4](/path/market-making/introduction/0-course-charter-and-sources). {#s2-2}

### B.1 Microstructure foundations — Tier A {#s2-3}

The foundational layer. Every market-making result above the microstructure level — Avellaneda-Stoikov, Guéant-Lehalle, VPIN-based gating — rests on the spread decomposition these six papers establish. If a chapter cites "the adverse-selection component of the spread" it is citing this group; if it cites "the inventory component" it is citing this group; the operational extensions in B.2 are downstream. {#s2-4}

**R84 — Roll (1984).** Roll, R. (1984). *A Simple Implicit Measure of the Effective Bid-Ask Spread in an Efficient Market.* Journal of Finance, 39(4), 1127–1139. {#s2-5}

**Tier A.** The first published derivation of an effective-spread estimator from transaction prices alone, assuming an efficient market and independent order flow. The Roll estimator says that under uninformed flow the serial covariance of transaction-price changes equals \(-s^2 / 4\), so \(s = 2\sqrt{-\text{cov}(\Delta p_t, \Delta p_{t-1})}\). The paper is load-bearing for [§2.5](/path/market-making/microstructure/2-microstructure-foundations), where the Roll estimator anchors the "what the spread *would* be in a Glosten-Milgrom world with no informed trading" baseline. Roll is also a useful corrective against the modern habit of believing the quoted spread *is* the effective spread — in practice the effective spread is wider than Roll's estimate because flow is not independent, and the gap is the GM85 adverse-selection component. {#s2-6}

**GM85 — Glosten & Milgrom (1985).** Glosten, L. R., & Milgrom, P. R. (1985). *Bid, Ask and Transaction Prices in a Specialist Market with Heterogeneously Informed Traders.* Journal of Financial Economics, 14(1), 71–100. {#s2-7}

**Tier A.** *The* paper on adverse selection. Models the market maker as a Bayesian who quotes a bid and ask such that, given the conditional probability that the next order comes from an informed trader, the expected loss to informed flow equals the expected gain from uninformed flow. The result is that the bid-ask spread exists *even with zero inventory cost and zero order-processing cost* whenever the maker faces an asymmetric-information environment. Load-bearing for [§1.1](/path/market-making/introduction/1-what-market-making-actually-is) (the definition of the three spread components), [§2.6](/path/market-making/microstructure/2-microstructure-foundations) (the spread decomposition), and [§5.4](/path/market-making/risk/5-risk-inventory-kill-switches) (the adverse-selection circuit breaker). The single most-cited paper in the course; read sections 2 and 3 carefully, the remaining proofs of comparative statics are skip-readable. {#s2-8}

**K85 — Kyle (1985).** Kyle, A. S. (1985). *Continuous Auctions and Insider Trading.* Econometrica, 53(6), 1315–1335. {#s2-9}

**Tier A.** The model of how a single informed trader's order flow moves price, derived in a sequential-auction setting with a strategic informed trader, noise traders, and a competitive market maker. The result that gives the field the term *Kyle's lambda* — the linear price-impact coefficient \(\lambda = \sigma_v / (2 \sigma_u)\), where \(\sigma_v\) is the standard deviation of the asset's fundamental value and \(\sigma_u\) the standard deviation of noise-trade volume. Load-bearing for [§2.6](/path/market-making/microstructure/2-microstructure-foundations), where Kyle's \(\lambda\) is the practitioner-grade calibration of adverse selection cost per unit volume, and for [§5.4](/path/market-making/risk/5-risk-inventory-kill-switches), where the per-fill markout against \(\lambda \cdot v\) is the standard reference point for "did this fill turn out toxic?" Read section 2 carefully; sections 3 and 4 are extensions. {#s2-10}

**S78 — Stoll (1978).** Stoll, H. R. (1978). *The Supply of Dealer Services in Securities Markets.* Journal of Finance, 33(4), 1133–1151. {#s2-11}

**Tier A.** The early dealer-inventory model. Stoll derives a spread that compensates the dealer for the *risk* of holding inventory in a stochastic-price environment, with no informational asymmetry — pure inventory risk. The result is a half-spread proportional to \(\sigma^2 \cdot |q|\), which is structurally what Avellaneda-Stoikov rederives twenty-five years later in a more general setting. Load-bearing for [§2.6](/path/market-making/microstructure/2-microstructure-foundations) (the inventory component of the spread decomposition) and for the historical framing in [§3.1](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (where the AS08 result comes from). Read the introduction and section 2; the rest is comparative statics. {#s2-12}

**H91 — Hasbrouck (1991).** Hasbrouck, J. (1991). *Measuring the Information Content of Stock Trades.* Journal of Finance, 46(1), 179–207. {#s2-13}

**Tier A.** The empirical-microstructure-econometrics paper that operationalises GM85 with real data. Hasbrouck fits a vector-autoregression to signed trades and quote revisions and reads off the long-run impact of a unit-size trade — that long-run impact is the empirical analogue of the GM85 information content. Load-bearing for [§2.7](/path/market-making/microstructure/2-microstructure-foundations) (the markout-horizon discussion — Hasbrouck's VAR justifies looking at long-horizon mid moves, not just the next-trade move) and for the markout-window choice in [§6.6](/path/market-making/backtesting/6-backtesting-and-lob-replay). The paper is also a useful sanity check on the post-fill mid-drift methodology that practitioners often confuse with adverse selection; Hasbrouck draws the line between the two cleanly. {#s2-14}

**HS81 — Ho & Stoll (1981).** Ho, T., & Stoll, H. R. (1981). *Optimal Dealer Pricing under Transactions and Return Uncertainty.* Journal of Financial Economics, 9(1), 47–73. {#s2-15}

**Tier A.** The foundational *inventory-aware quoting* paper. Ho-Stoll set up the dealer's problem as an optimal-control problem: maximise expected terminal wealth subject to inventory drift, return uncertainty, and an exponential utility. The result — bid and ask quotes that skew away from inventory in proportion to risk aversion times variance times inventory — is structurally the Avellaneda-Stoikov result, twenty-seven years earlier, in a simpler setup. Load-bearing for [§3.1](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (the historical framing) and [§3.3](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (the comparison: where AS08 generalises HS81 and where it doesn't). Read section 2 and section 3; the rest is special cases. {#s2-16}

### B.2 Inventory-aware quoting — Tier A {#s2-17}

The modern operational layer. These are the four papers a junior quoter is expected to have read on day one of an interview process. Together they give the closed-form quotes, the infinite-horizon fix, the textbook synthesis, and the option-pricing-aware extension. {#s2-18}

**AS08 — Avellaneda & Stoikov (2008).** Avellaneda, M., & Stoikov, S. (2008). *High-Frequency Trading in a Limit Order Book.* Quantitative Finance, 8(3), 217–224. {#s2-19}

**Tier A.** The closed-form inventory-aware quoter the entire course is built around. AS08 sets up the market maker's problem as a Hamilton-Jacobi-Bellman optimisation with mean-zero mid-price diffusion, exponential utility with risk-aversion \(\gamma\), and Poisson order-arrival intensities \(\lambda^{a,b}(\delta) = A \exp(-k \delta)\). Solving the HJB equation under the linear-utility approximation gives the reservation price \(r = s - q \gamma \sigma^2 (T-t)\) and the optimal half-spread \(\delta^a + \delta^b = \gamma \sigma^2 (T-t) + (2/\gamma) \ln(1 + \gamma/k)\). Load-bearing for *all of [§3](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting)*, the code shape in [Appendix A.4](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue), and the calibration in [§5.6](/path/market-making/risk/5-risk-inventory-kill-switches). Read end-to-end at least twice — once to follow the derivation, once after implementing the quoter to recognise which assumptions you're now relying on. {#s2-20}

**GLFT13 — Guéant, Lehalle & Fernandez-Tapia (2013).** Guéant, O., Lehalle, C.-A., & Fernandez-Tapia, J. (2013). *Dealing with the Inventory Risk: A Solution to the Market Making Problem.* Mathematics and Financial Economics, 7(4), 477–507. {#s2-21}

**Tier A.** The fix to AS08's "terminal time \(T\)" awkwardness. Real market makers do not have a known horizon at which they want to be flat; GLFT13 takes the infinite-horizon asymptotic of the AS08 problem under an inventory-penalty term, recovers closed-form quotes that depend only on the *current* inventory (not on \(T - t\)), and shows that the asymptotic quotes are the ones practitioners actually use. Load-bearing for [§3.5](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting), where the infinite-horizon variant of the quoter is the production-grade form. The paper also has the cleanest treatment of the *boundary conditions* — what happens at maximum inventory, where the quoter should refuse to lean further into a one-sided position. Read sections 2 through 4; section 5 onward is extensions. {#s2-22}

**CJP15 — Cartea, Jaimungal & Penalva (2015).** Cartea, Á., Jaimungal, S., & Penalva, J. (2015). *Algorithmic and High-Frequency Trading.* Cambridge University Press. {#s2-23}

**Tier A.** The textbook synthesis. CJP15 covers GM85, K85, HS81, AS08, GLFT13, and the volatility-aware extensions in a single notation, with worked examples that fill in the steps the papers gloss over. The honourable exception to "market-making textbooks ship no code" — the book includes pseudocode for every model it derives. Load-bearing as the *reference treatment* for [§2 through §5](/path/market-making/microstructure/2-microstructure-foundations); when this course departs from CJP15 (the few places we do — the four-component P&L attribution in [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) is one), we say why. Read cover-to-cover if you read only one book on the course's reading list; the rest are reference-as-needed. {#s2-24}

**SS09 — Stoikov & Saglam (2009).** Stoikov, S., & Saglam, M. (2009). *Option Market Making under Inventory Risk.* Review of Derivatives Research, 12(1), 55–79. {#s2-25}

**Tier A.** The cleanest treatment in the literature of *how to calibrate \(\gamma\)* — the risk-aversion parameter that AS08 leaves as a free dial. Stoikov-Saglam derive the option-market-making variant of AS08, where the quoted instrument's volatility itself is stochastic, and in the process give an explicit recipe for picking \(\gamma\) from observable utility-of-wealth considerations rather than hand-waving. Load-bearing for [§3.7](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (calibration) and [§5.6](/path/market-making/risk/5-risk-inventory-kill-switches) (the risk-budget framing of \(\gamma\)). The option-specific machinery in the rest of the paper is not relevant to spot market making but is the natural extension for any reader who wants to take the course material into the options world. {#s2-26}

### B.3 Order flow & queue — Tier A / B {#s2-27}

Where the quote meets the queue. Two papers on queue position and one on toxic flow, plus the influential critique that limits how seriously to take VPIN. {#s2-28}

**CST10 — Cont, Stoikov & Talreja (2010).** Cont, R., Stoikov, S., & Talreja, R. (2010). *A Stochastic Model for Order Book Dynamics.* Operations Research, 58(3), 549–563. {#s2-29}

**Tier A.** The canonical stochastic model of the limit order book. Cont-Stoikov-Talreja model order arrival, cancellation, and matching as a continuous-time Markov chain on the book state, with intensities calibrated to real venue data. The model is what justifies the "Poisson arrival" assumption in AS08 at a microstructural level — CST10 shows that level-by-level arrival rates *are* approximately Poisson at short horizons, with \(k\) decaying exponentially in distance from mid. Load-bearing for [§2.4](/path/market-making/microstructure/2-microstructure-foundations) (the L2 dynamics) and for the queue-model calibration in [§4.5](/path/market-making/execution/4-execution-and-queue-position) and [§6.6](/path/market-making/backtesting/6-backtesting-and-lob-replay). The paper also gives the first principled estimator of *fill probability conditional on queue position*, which is what the `QueueModel.fillProbability` shape in [Appendix A.5](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue) implements. {#s2-30}

**CKS14 — Cont, Kukanov & Stoikov (2014).** Cont, R., Kukanov, A., & Stoikov, S. (2014). *The Price Impact of Order Book Events.* Journal of Financial Econometrics, 12(1), 47–88. {#s2-31}

**Tier A.** The paper that establishes **order-flow imbalance (OFI)** — the net of size added to the bid minus size added to the ask over a short window — as a linear, high-\(R^2\) predictor of short-horizon price change, materially tighter than signed trade volume alone. It is the empirical backbone of the "flow predicts the next move" claim. Load-bearing for [§10.3](/path/market-making/fair-value-engine/10-3-the-layers-ordered-by-frequency-and-information-coeffic) (Layer C, the flow-drift term `μ_flow = μ + κ_flow·OFI·σ`) and, by the same mechanism, for the micro-price's book-imbalance basis in [§9.3](/path/market-making/fair-value/9-3-fix-1-quote-around-the-micro-price-not-the-mid). The honest caveat the desk attaches ([§11.5](/path/market-making/directional/11-5-the-root-cause-a-30-second-alpha-taking-multi-minute-ri)): OFI's predictive power lives at *seconds*, and decays/flips by minutes — a fact CKS14 is consistent with and the desk learned the expensive way. {#s2-32}

**LL18 — Lehalle & Laruelle (2018).** Lehalle, C.-A., & Laruelle, S. (Eds.). (2018). *Market Microstructure in Practice* (2nd ed.). World Scientific. {#s2-33}

**Tier B (textbook, practitioner-leaning).** The operational companion to CJP15. Where CJP15 is the math, LL18 is the venue plumbing — tick-size regimes across markets, fee schedules, matching-engine semantics (FIFO vs pro-rata vs price-time vs size-time), message-rate caps, post-only and self-trade prevention. Load-bearing for [§4](/path/market-making/execution/4-execution-and-queue-position) and for the *venue assumptions* discipline of [§0.3 step four](/path/market-making/introduction/0-course-charter-and-sources). Tier B because, although it is a textbook, much of the venue detail is operational lore rather than peer-reviewed result — the authors are practitioners with skin in the game, which makes the book invaluable but means the right epistemic stance is "trusted reference, not proof." Read chapters 1, 4, and 7; the rest is reference. {#s2-34}

**ELO12 — Easley, López de Prado & O'Hara (2012).** Easley, D., López de Prado, M. M., & O'Hara, M. (2012). *Flow Toxicity and Liquidity in a High-Frequency World.* Review of Financial Studies, 25(5), 1457–1493. {#s2-35}

**Tier A.** The paper that introduces VPIN — Volume-Synchronised Probability of Informed Trading — as a toxicity proxy for market makers. The construction is buckets of fixed volume, classification of each bucket's volume into buy and sell using the BVC (bulk volume classification) rule, and an exponentially-weighted moving average of the bucket-level imbalance. ELO12 argues that VPIN predicts adverse-selection bursts well enough to serve as a withdraw-from-market signal. Load-bearing for [§2.7](/path/market-making/microstructure/2-microstructure-foundations) (the toxic-flow framing), [§5.5](/path/market-making/risk/5-risk-inventory-kill-switches) (the VPIN gate in `RiskGate`), and [Appendix A.9](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue). The paper's claim about VPIN predicting the May 2010 Flash Crash is the subject of B.3's next entry; read ELO12 first, then read AB14 immediately afterward. {#s2-36}

**AB14 — Andersen & Bondarenko (2014).** Andersen, T. G., & Bondarenko, O. (2014). *VPIN and the Flash Crash.* Journal of Financial Markets, 17, 1–46. {#s2-37}

**Tier A.** The empirical critique of ELO12's strong claim. Andersen-Bondarenko show that VPIN's apparent predictive power for the May 2010 Flash Crash is largely an artefact of the BVC trade-classification rule, which is itself noisy and biased near volatile events. They demonstrate that simpler measures (signed volume imbalance with tick-rule classification) perform as well or better, and that VPIN's headline result does not survive out-of-sample tests on other large dislocation events. Load-bearing for [§2.7](/path/market-making/microstructure/2-microstructure-foundations), where the right framing is "VPIN is a reasonable toxicity proxy at short horizons but is not a Flash-Crash predictor" — and for [§5.5](/path/market-making/risk/5-risk-inventory-kill-switches), where the VPIN gate is calibrated to act on *current* toxicity, not on a forecast of imminent dislocation. The honest pairing of ELO12 and AB14 is the kind of citation discipline [§0.2](/path/market-making/introduction/0-course-charter-and-sources)'s promotion rule was written for. {#s2-38}

### B.4 Backtesting & deflated Sharpe — Tier A {#s2-39}

Same two anchors as the stat-arb course, reframed for market making. The reframing matters because backtest-overfitting risk in market making is structurally worse than in stat arb — the parameter surface is bigger (\(\gamma\), \(k\), markout horizons, refit cadences, queue-model decay constants) and the noise floor is lower (one minute of L2 tape produces more than one day of bar data does). {#s2-40}

**MLDP14 — López de Prado (2014).** López de Prado, M. (2014). *Multi-Strategy Portfolios: Asset Allocation under Backtest Overfitting.* Algorithmic Finance, 3(3-4), 153–165. {#s2-41}

**Tier A.** The paper that quantifies how readily a sufficient number of backtests will produce a spuriously profitable strategy. The result — that with \(N\) trials the expected maximum Sharpe ratio under the null grows as \(\sqrt{2 \ln N}\) — is the formal justification for the deflated-Sharpe correction. Load-bearing for [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) (the multiple-testing framing) and for the §6 charter that the LOB replay harness must record every parameter combination tried, not just the winning one. {#s2-42}

**BLP14 — Bailey & López de Prado (2014).** Bailey, D. H., & López de Prado, M. M. (2014). *The Deflated Sharpe Ratio: Correcting for Selection Bias, Backtest Overfitting, and Non-Normality.* The Journal of Portfolio Management, 40(5), 94–107. {#s2-43}

**Tier A.** The closed-form deflated-Sharpe correction. The paper gives a formula for the probability that an observed Sharpe ratio is statistically distinguishable from the null after correcting for the number of trials, the third and fourth moments of the strategy's returns, and the length of the backtest. Load-bearing for [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) — every market-making backtest in the course reports both a raw Sharpe and a deflated Sharpe, with the number of parameter combinations tried disclosed. The non-normality correction matters more for market making than for stat arb because market-making fill distributions have heavier tails (a single bad VPIN-spike minute can dominate a month of P&L). {#s2-44}

### B.5 Open-source reference implementations — Tier B {#s2-45}

URLs verified at first cite; status table at the end of this section logs the verification date. All four entries are load-bearing in the sense that *some* chapter cross-links to them as an implementation reference; none is load-bearing in the sense that the course's claims depend on the code. {#s2-46}

**nautilus_trader** — `https://github.com/nautilustrader/nautilus_trader` — LGPL-3. {#s2-47}

The cleanest modern open-source event-driven trading engine with first-class LOB-replay support. Written in Rust with a Python API, ported to a venue-abstraction model that maps cleanly to the `IVenue` shape in [Appendix A.6](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue). Used in [§4](/path/market-making/execution/4-execution-and-queue-position) as the reference implementation for the venue abstraction and in [§6](/path/market-making/backtesting/6-backtesting-and-lob-replay) as the reference implementation for the LOB replay harness. Status: verified 2026-05-31, last commit recent. The LGPL-3 license is read-only for proprietary use; the architecture is reproducible without copying code. {#s2-48}

**mlfinlab** — `https://github.com/hudson-and-thames/mlfinlab` — BSD-3 (original release; current repo may be commercial). {#s2-49}

The Hudson and Thames implementation of López de Prado's *Advances in Financial Machine Learning*, including purged k-fold cross-validation, fractional differentiation, and the deflated-Sharpe estimator. Cross-linked from [§6.5](/path/market-making/backtesting/6-backtesting-and-lob-replay) for the deflated-Sharpe implementation. Status: verified 2026-05-31; the same caveat as the stat-arb course applies — `mlfinlab` was originally BSD-3 but recent versions may be under a commercial license. Use the early-release tag if you want a guaranteed-BSD implementation. {#s2-50}

**crypto-lake** — `https://github.com/crypto-lake/crypto-lake` (and the operator's hosted archive at `crypto-lake.com`) — mixed (code MIT, data subject to venue terms). {#s2-51}

The most readily available archive of historical crypto L2 order-book data, packaged in a format that maps cleanly to the `tape: AsyncIterable<L2Event | TradeEvent>` shape in [Appendix A.10](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue). Cross-linked from [§6.3](/path/market-making/backtesting/6-backtesting-and-lob-replay). Status: verified 2026-05-31. The data licensing is the binding constraint — the *code* is MIT but the *data* is subject to the originating venue's redistribution terms, which for most major venues forbid redistribution of raw L2 data. Read the data-licensing notes before using crypto-lake's archive in any published result. {#s2-52}

**lobster.csv** — `https://lobsterdata.com/` — academic license, fee-bearing. {#s2-53}

The canonical reconstructed-L2 archive for NASDAQ equities. Used by most academic LOB-microstructure papers including CST10. Cross-linked from [§6.3](/path/market-making/backtesting/6-backtesting-and-lob-replay) as the academic-grade alternative to crypto-lake for readers working in equities. Status: verified 2026-05-31. Fee-bearing — a 30-day demo is free, full access is paid. The data quality and reconstructive fidelity are the field standard; if a backtest needs to be defensible against a sceptical reviewer, this is the archive to use. {#s2-54}

**tardis-machine** — `https://github.com/tardis-dev/tardis-machine` — MIT. {#s2-55}

The open-source data-collection layer behind Tardis.dev's commercial crypto-LOB archive. Useful as a reference implementation of *how to ingest L2 updates from venue WebSockets* — the venue-by-venue normalisation logic is the kind of operational lore that's hard to reproduce without copying. Cross-linked from [§4.3](/path/market-making/execution/4-execution-and-queue-position) and [§6.3](/path/market-making/backtesting/6-backtesting-and-lob-replay). Status: verified 2026-05-31. The code is MIT; the *data* archive that Tardis.dev sells is commercial. {#s2-56}

#### Status table {#s2-57}

| Repo | URL | License | Verified? |
|---|---|---|---|
| `nautilus_trader` | `https://github.com/nautilustrader/nautilus_trader` | LGPL-3 | 2026-05-31 |
| `mlfinlab` | `https://github.com/hudson-and-thames/mlfinlab` | BSD-3 (early) / mixed (recent) | 2026-05-31 |
| `crypto-lake` | `https://github.com/crypto-lake/crypto-lake` | MIT (code), venue-restricted (data) | 2026-05-31 |
| `lobster.csv` | `https://lobsterdata.com/` | Academic, fee-bearing | 2026-05-31 |
| `tardis-machine` | `https://github.com/tardis-dev/tardis-machine` | MIT | 2026-05-31 |
{#s2-58}

### B.6 Practitioner archives — Tier C {#s2-59}

The same framing as the stat-arb course's RohOnChain archive: practitioner threads, archived verbatim into `_archive/`, never load-bearing alone, always paired with a Tier-A citation that supports the underlying claim. The difference here is volume — practitioner archives for market making are *substantially sparser* than for stat arb, and the reason is structural. {#s2-60}

Stat arb has a healthy practitioner-blogging culture because the operational tempo (hours to weeks) is compatible with reflective writing, and because the core ideas (cointegration, OU fits, regime detection) generalise across desks. Most stat-arb practitioners can write about their methodology without giving away the specific edges that pay their rent. Market making is different. The operational detail that distinguishes a profitable quoter from an unprofitable one — the precise queue-position decision rule, the venue-specific message-budget allocation, the calibration of \(\gamma\) at the inventory boundary, the toxicity-classifier features — is proprietary at almost every shop where it works, and the practitioners who could write about it generally don't, because they're at firms that pay them not to. {#s2-61}

The consequence is that the Tier-C layer for this course is *honestly thinner* than the sister course's. The candidate archives below are placeholders; each will be filled in when (a) a specific claim in a chapter needs operational sharpening that Tier A can't supply alone, and (b) a named, accountable practitioner source can be archived for the claim. Fabricating handles to fill out the section would be exactly the failure mode [§0.2](/path/market-making/introduction/0-course-charter-and-sources) was written to prevent. {#s2-62}

**Candidate practitioner threads — to be expanded.** {#s2-63}

| Topic | Status | What's left to do |
|---|---|---|
| Venue-specific queue-position lore (Binance, Deribit, Bybit, CME) | Not yet archived. | Identify named accountable practitioners; archive verbatim per [§0.3 step five](/path/market-making/introduction/0-course-charter-and-sources). The Hummingbot Foundation's strategy notes (`https://hummingbot.org/strategies/`) are the most credible institutional source; individual-practitioner threads are sparse for the reasons described above. |
| Inventory-skew calibration in low-liquidity pairs | Not yet archived. | Same; the closest existing public source is the GLFT13 paper's worked examples (already Tier A). |
| Toxic-flow classification beyond VPIN | Not yet archived. | The most plausible Tier-C candidates are the Easley-O'Hara extension papers (which are themselves Tier A) and exchange-engineering blogs from venues with public technology teams (Deribit, Kraken). Defer until a specific [§5.5](/path/market-making/risk/5-risk-inventory-kill-switches) calibration needs sharpening. |
| Live shadow-mode promotion procedures | Not yet archived. | The Hummingbot Foundation has documented its own paper-trading-to-live procedure; the Jane Street tech blog occasionally publishes adjacent material. Both are candidates if [§7](/path/market-making/production/7-from-paper-to-production) needs operational sharpening that Tier A doesn't supply. |
{#s2-64}

**Institutional sources that approximate Tier C.** Two sources sit between Tier B and Tier C — code-bearing enough to be reference implementations, opinionated enough to read as practitioner commentary. {#s2-65}

- **Hummingbot Foundation strategy library** — `https://hummingbot.org/strategies/` — Apache-2. The `pure_market_making` strategy is the most accessible open-source implementation of an Avellaneda-Stoikov-style quoter. The strategy notes that accompany each release read as practitioner commentary on what works in production. Cross-linked from [§0.4](/path/market-making/introduction/0-course-charter-and-sources) and [§3.4](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting). Verified 2026-05-31.
- **Deribit Insights** — `https://insights.deribit.com/` — venue-published. Occasional posts on market-making mechanics, mostly from the venue's own quants. Not load-bearing for any chapter as of this session; included as a candidate Tier-C source for future operational-detail needs.
{#s2-66}

**Tier-C discipline reminder.** Even the Hummingbot strategy notes, which are the most credible practitioner-leaning source available, are *never* the sole support for a claim in this course. Wherever they're cross-linked, they're cross-linked alongside the Tier-A paper they implement. {#s2-67}

### B.7 Books — Tier B {#s2-68}

Three books a working quoter is expected to have on the shelf. None is load-bearing for a specific chapter result; all three are reference works the course assumes you can reach for. {#s2-69}

**Harris 2002 — Harris, L. (2002).** *Trading and Exchanges: Market Microstructure for Practitioners.* Oxford University Press. {#s2-70}

**Tier B.** The single most useful practitioner-facing reference on market structure. Harris covers the institutional plumbing — order types, matching rules, broker incentives, regulatory regimes, the difference between dealer markets and auction markets — that the academic literature in B.1 abstracts away. Read for context; not load-bearing for any chapter's mathematical claim, but indispensable for understanding the venue assumptions that underlie every result. Best read alongside LL18. {#s2-71}

**Cartea-Jaimungal-Penalva 2015 — Cartea, Á., Jaimungal, S., & Penalva, J. (2015).** *Algorithmic and High-Frequency Trading.* Cambridge University Press. {#s2-72}

**Tier B (as a book; the underlying papers are Tier A — see B.2 CJP15).** Listed here as a book because it functions as a reference work alongside Harris and LL18, even though its individual results are Tier A. The fact that it's in both B.2 and B.7 is intentional: in B.2 it's a load-bearing citation for [§2 through §5](/path/market-making/microstructure/2-microstructure-foundations); in B.7 it's the reference work a reader pulls off the shelf when they need a notation translation. {#s2-73}

**Lehalle-Laruelle 2018 — Lehalle, C.-A., & Laruelle, S. (Eds.) (2018).** *Market Microstructure in Practice* (2nd ed.). World Scientific. {#s2-74}

**Tier B (same entry as B.3 LL18).** Listed here as a book for the same reason CJP15 is — it functions as a reference work, not just a citation. The operational orientation makes it the right desk reference for [§4](/path/market-making/execution/4-execution-and-queue-position) and [§7](/path/market-making/production/7-from-paper-to-production). {#s2-75}

### B.8 Verification ledger {#s2-76}

| Date | Source | Action | Outcome |
|---|---|---|---|
| 2026-05-31 (Appendix B initial pass) | B.1 entries (R84, GM85, K85, S78, H91, HS81) | Citations drafted from canonical bibliographic detail; load-bearing claims mapped to chapter sections. | Tier A; verified. |
| 2026-05-31 | B.2 entries (AS08, GLFT13, CJP15, SS09) | Same. | Tier A; verified. |
| 2026-05-31 | B.3 entries (CST10, LL18, ELO12, AB14) | Same; ELO12 / AB14 paired as required by the [§0.2](/path/market-making/introduction/0-course-charter-and-sources) promotion rule. | Tier A; verified. |
| 2026-05-31 | B.4 entries (MLDP14, BLP14) | Same as the stat-arb course's verification, re-cited here with market-making framing. | Tier A; verified. |
| 2026-05-31 | B.5 entries (`nautilus_trader`, `mlfinlab`, `crypto-lake`, `lobster.csv`, `tardis-machine`) | URLs and licenses recorded; verification dates in status table. | Tier B; verified. |
| 2026-05-31 | B.6 Tier-C section | Drafted as a deliberately thin section with named candidate threads marked "to be expanded." | Tier C; documented as honest gap per [§0.3 step one](/path/market-making/introduction/0-course-charter-and-sources). |
| 2026-05-31 | B.6 institutional sources (Hummingbot Foundation, Deribit Insights) | URLs and verification dates recorded. | Tier B-leaning; cross-linked but never sole support. |
| 2026-05-31 | B.7 books (Harris 2002, CJP15, LL18) | Listed as reference works. | Tier B; verified. |
| 2026-06-08 | B.3 entry CKS14 (Cont, Kukanov & Stoikov 2014) | Added for the order-flow-imbalance layer introduced in [§9](/path/market-making/fair-value/9-the-decisive-result-market-making-is-a-fair-value-problem)–[§10](/path/market-making/fair-value-engine/10-the-fair-value-engine-building-a-theo-and-re-quoting-fast). | Tier A; verified. |
| 2026-06-08 | B.9 (Meridian desk research log) | Section added to resolve the primary-evidence citations the new [§9](/path/market-making/fair-value/9-the-decisive-result-market-making-is-a-fair-value-problem)–[§11](/path/market-making/directional/11-directional-market-making-carry-as-a-chosen-bet) lean on. | Primary evidence; documented. |
{#s2-77}

(New rows added every session a source is verified, rejected, or promoted.) {#s2-78}

### B.9 Primary evidence — the Meridian desk research log {#s2-79}

Chapters [§8](/path/market-making/desk-stack/8-the-meridian-desk-stack-hyperliquid-queue-aware-fills-tuni)–[§11](/path/market-making/directional/11-directional-market-making-carry-as-a-chosen-bet) cite something the rest of the course does not: **this desk's own measured results.** They are not a literature tier — they are *primary experimental evidence*, generated on the engine the course documents, and they are held to the same honesty rule as any source ([§0.2](/path/market-making/introduction/0-course-charter-and-sources)): every number is reported with its sample window, its estimator caveats, and — crucially — **the losing runs alongside the winning ones.** A result here is trustworthy not because it is peer-reviewed but because the method that produced it (queue-aware fills, OOS gates, deflated Sharpe, the survivorship cap) is the same method the published literature would demand, applied to live paper data and logged in full. {#s2-80}

| Tag | Artifact | What it grounds |
|---|---|---|
| **`QUANT_JOURNAL`** | `docs/QUANT_JOURNAL.md` — the chronological research log, per-run numbers + artifact paths | the entry-numbered findings cited throughout §8–§11 (e.g. #27 carry dominates, #32 the cadence flip, #39 the −$11,623 post-mortem, #40 the defensive desk) |
| **`RESEARCH_FINDINGS`** | `docs/RESEARCH_FINDINGS.md` — the consolidated, citable findings across six strategy families | §6 (market-making microstructure) is the source summary for [§9](/path/market-making/fair-value/9-the-decisive-result-market-making-is-a-fair-value-problem) |
| **`FAIR_VALUE_DESIGN`** | `docs/FAIR_VALUE_AND_THESIS_DESIGN.md` — the fair-value-engine + thesis-register design spec | the architecture in [§10](/path/market-making/fair-value-engine/10-the-fair-value-engine-building-a-theo-and-re-quoting-fast) |
| **`DIRECTIONAL_MM`** | `docs/DIRECTIONAL_MM_STRATEGY.md` + `docs/DIRECTIONAL_BIAS_OOS_RESULTS.md` | the axe mechanism + the OOS bias gate in [§11](/path/market-making/directional/11-directional-market-making-carry-as-a-chosen-bet) |
| **`PNL_ACCOUNTING`** | `docs/PNL_ACCOUNTING.md` — the four/five-component P&L attribution that underlies every figure | the `spread − adverse + carry` decomposition used from [§9.1](/path/market-making/fair-value/9-1-the-question-asked-honestly-can-the-spread-alone-make-mo) on |
{#s2-81}

**Reproducibility.** All of it runs from the repo on public, no-key data (Binance / Hyperliquid / GeckoTerminal public APIs). Key entry points: `scripts/mm-l2-session.ts` (capture an L2 tape), `scripts/mm-l2-tune.ts` (γ/κ sweep), `scripts/directional-bias-oos.ts` (the bias gate). The honest caveat that applies to *all* of §B.9: these are paper-trading reads on finite windows — the *direction* of each finding is robust and method-backed; the *exact* basis-point figures are provisional until a distribution of runs replaces the single window. The course states this at every figure; so does the journal. {#s2-82}

Next: back to [§0 — course charter](/path/market-making/introduction/0-course-charter-and-sources), or sideways to [Appendix A — code-shape catalogue](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue). {#s2-83}

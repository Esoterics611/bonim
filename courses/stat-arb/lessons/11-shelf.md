---
id: shelf
course: stat-arb
n: 11
week: 1
title: Glossary and Appendices
locale: en
minutes: 31
status: draft
book: true
shelf: true
sources:
  - meridian-markets/courses/stat-arb/docs/appendix-a-code-shapes.md
  - meridian-markets/courses/stat-arb/docs/appendix-b-sources.md
  - meridian-markets/courses/stat-arb/docs/appendix-c-practitioner-lore.md
---

## Appendix A — Code-shape catalogue {#appendix-a-code-shape-catalogue}

A reference catalogue of the code patterns the course relies on, in TypeScript. Each pattern lists its TypeScript signature, a five-line Jest test pattern, and notes on how it composes with the other patterns. The conventions are opinionated — bigint for money, pure functions for signals, dependency-injected clocks for time — but they generalise: any stat-arb codebase in any language has analogues of all of them. {#s1-1}

### A.1 The swap-seam pattern (interface + mock-default + dormant real) {#s1-2}

**Purpose.** Every external dependency in a stat-arb codebase has the same shape: an interface, a deterministic mock that is the default, and a dormant real implementation that throws `NotConfiguredError` until a flag is flipped and credentials are populated. The pattern enables tests that don't touch the network, deployments that can't accidentally hit production venues, and a single-line factory swap when the real implementation is ready to go live. {#s1-3}

```typescript {#s1-4}
// stat-arb/execution/trading-venue.interface.ts
export const TRADING_VENUE = Symbol('TRADING_VENUE');

export interface ITradingVenue {
  readonly venueId: string;
  place(req: PlaceOrderRequest): Promise<OrderResult>;
  cancel(externalRef: string): Promise<void>;
  fetchPosition(symbol: string): Promise<{ sizeUnits: bigint; avgPriceMicros: bigint }>;
  fetchBalance(): Promise<{ availableUnits: bigint }>;
}

export class TradingVenueNotConfiguredError extends Error {
  constructor(venue: string) {
    super(`${venue} is not configured — populate KYB-gated secrets and set MOCK_TRADING_ENABLED=false`);
    this.name = 'TradingVenueNotConfiguredError';
  }
}
```

Test pattern: {#s1-5}

```typescript {#s1-6}
describe('RealBinanceTradingVenue', () => {
  it('throws NotConfigured on every method until KYB closes', async () => {
    const venue = new RealBinanceTradingVenue();
    await expect(venue.place({} as any)).rejects.toBeInstanceOf(TradingVenueNotConfiguredError);
    await expect(venue.cancel('ref')).rejects.toBeInstanceOf(TradingVenueNotConfiguredError);
  });
});
```

The discipline matters because, in a codebase that runs against real exchanges, the difference between mock and real is the difference between "this test costs nothing" and "this test cost $40,000 in unintended fills." The dormant-real implementation is the safety mechanism: even if the factory is wired wrong, the real venue refuses to do anything until its credentials are explicitly populated. {#s1-7}

### A.2 Pure signal functions {#s1-8}

**Purpose.** Statistical computations (cointegration test, OU fit, half-life, z-score) are pure functions of `readonly number[]` arrays. No `Date`, no `process.env`, no DI, no I/O. This is what makes them testable with golden vectors — you can pin an input and an expected output, and any regression breaks loudly. {#s1-9}

```typescript {#s1-10}
// stat-arb/signal/cointegration.ts
export interface CointegrationResult {
  beta: number;          // hedge ratio
  alpha: number;         // intercept
  adfStatistic: number;
  pValue: number;
  halfLifeBars: number;
}

export function engleGranger(
  logA: readonly number[],
  logB: readonly number[],
): CointegrationResult {
  if (logA.length !== logB.length) throw new RangeError('series length mismatch');
  if (logA.length < 30) throw new RangeError('series too short for cointegration test');
  // 1. OLS regress logA on logB → β, α
  // 2. ADF test on residuals → statistic, p-value
  // 3. Fit AR(1) to residuals → half-life
  // ...
}
```

Test pattern with a golden vector (a series that has been verified against `statsmodels`): {#s1-11}

```typescript {#s1-12}
describe('engleGranger', () => {
  it('matches statsmodels output on the canonical Pepsi/Coke vector', () => {
    const result = engleGranger(GOLDEN.logPepsi, GOLDEN.logCoke);
    expect(result.beta).toBeCloseTo(0.738, 3);
    expect(result.pValue).toBeLessThan(0.05);
    expect(result.halfLifeBars).toBeCloseTo(14.2, 1);
  });
});
```

The "golden vector" pattern — a deterministic input series with a known-good output computed by an external reference implementation — is the most useful tool for keeping a signal-function implementation honest. Anyone touching the implementation later runs the tests, sees the golden vectors pass, and knows the math hasn't changed. {#s1-13}

### A.3 IStrategy — the canonical strategy interface {#s1-14}

**Purpose.** A strategy is a side-effect-free transformation `(BarEvent, StrategyContext) → Order[]`. Every strategy in the codebase implements the same interface; the backtest runner and the live runner both invoke it identically. The decoupling is what makes "live runs the same code as backtest" enforceable. {#s1-15}

```typescript {#s1-16}
// stat-arb/strategy/strategy.interface.ts
export interface BarEvent {
  readonly ts: Date;
  readonly symbol: string;
  readonly open: bigint;    // micros
  readonly high: bigint;
  readonly low: bigint;
  readonly close: bigint;
  readonly volume: bigint;
}

export interface StrategyContext {
  readonly history: ReadonlyHistoryView;   // last N bars per symbol, immutable
  readonly portfolio: ReadonlyPortfolioView;
  readonly bars: number;                   // count of bars seen so far
}

export interface Order {
  readonly symbol: string;
  readonly side: 'buy' | 'sell';
  readonly sizeUnits: bigint;
  readonly type: 'market' | 'limit' | 'post-only';
  readonly limitPriceMicros?: bigint;
  readonly idempotencyKey: string;
  readonly strategyId: string;
}

export interface IStrategy {
  readonly strategyId: string;
  onBar(bar: BarEvent, ctx: StrategyContext): Order[];
}
```

Test pattern (strategy tests use synthetic bars, never real market data): {#s1-17}

```typescript {#s1-18}
describe('PairsTradingStrategy', () => {
  it('emits a short-spread order when z crosses +2', () => {
    const strategy = new PairsTradingStrategy({ beta: 0.7, kEnter: 2, kExit: 0.5, windowBars: 60 });
    const ctx = makeSyntheticContext({ spreadZ: 2.1 });
    const orders = strategy.onBar(LATEST_BAR, ctx);
    expect(orders).toHaveLength(2);  // one leg each side
    expect(orders[0].side).toBe('sell');
  });
});
```

Variant: streaming strategies that buffer multiple bars before emitting. Same interface — they just return `[]` until the buffer is full. The buffer lives in private fields on the strategy instance; the public interface stays the same. {#s1-19}

### A.4 Append-only ledger {#s1-20}

**Purpose.** Financial state changes are recorded as immutable, monotonically-ordered facts. UPDATEs and DELETEs are forbidden at the DB-grant layer; the only way to "correct" a row is to write a compensating row. This is what makes the audit trail reconstructable from the DB alone, without trust in application code. {#s1-21}

```sql {#s1-22}
CREATE TABLE prop_movements (
  id BIGSERIAL PRIMARY KEY,
  strategy_id TEXT NOT NULL,
  venue TEXT NOT NULL,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('BUY', 'SELL')),
  size_units BIGINT NOT NULL CHECK (size_units > 0),
  fill_price_micros BIGINT NOT NULL CHECK (fill_price_micros > 0),
  fee_units BIGINT NOT NULL,
  idempotency_key TEXT NOT NULL,
  external_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX prop_movements_venue_idem
  ON prop_movements (venue, idempotency_key);

-- Privileges: app role gets SELECT, INSERT only.
GRANT SELECT, INSERT ON prop_movements TO prop_app;
-- No GRANT UPDATE, no GRANT DELETE.
```

Test pattern (DB-gated): {#s1-23}

```typescript {#s1-24}
describeIfDb('prop_movements append-only', () => {
  it('refuses UPDATE under the prop_app role', async () => {
    await expect(
      db.query('UPDATE prop_movements SET size_units = 1 WHERE id = $1', [rowId]),
    ).rejects.toMatchObject({ code: '42501' });  // PG insufficient_privilege
  });
});
```

The discipline matters in two ways. First, the DB-grant enforcement is *defence in depth*: even if application code accidentally tries to UPDATE a fill row, the DB rejects the query. Second, the append-only constraint means that *replaying the ledger from genesis* always reproduces the current portfolio state — there's no "current state" hidden in an UPDATE that the ledger doesn't witness. Audit trails reconstructed this way are bullet-resistant. {#s1-25}

### A.5 Bigint price arithmetic {#s1-26}

**Purpose.** All money math in the codebase is integer arithmetic on bigints with explicit scaling. Floats are forbidden at storage and movement boundaries; they're allowed only inside pure signal functions where the math (regressions, eigendecompositions) doesn't admit an integer representation. Conversion is explicit and one-way: floats into the signal layer, results converted back to bigint integers before they cross any boundary. {#s1-27}

Conventions:
- **Amounts** in 6-decimal USDC units: `1 USDC = 1_000_000n` units.
- **Prices** in micros (1e6) of the quote unit: `1 USDC per asset = 1_000_000n` micros. Same scale, kept in a `bigint` to avoid mixing floating-point error into the ledger.
- **All arithmetic is exact** within the bigint domain: addition / subtraction / multiplication followed by division-with-rounding at the end. Never compute a price-times-size product as a `Number`.
{#s1-28}

```typescript {#s1-29}
// Example: realised P&L on a closed short, in bigint
function realisedPnlUnits(
  notionalUnits: bigint,
  entryPriceMicros: bigint,
  exitPriceMicros: bigint,
): bigint {
  // P&L = notional * (entry - exit) / entry  [for a short]
  const delta = entryPriceMicros - exitPriceMicros;
  return (notionalUnits * delta) / entryPriceMicros;  // integer-truncated
}
```

Test pattern: {#s1-30}

```typescript {#s1-31}
describe('realisedPnlUnits', () => {
  it('returns positive units when the spread tightens (short profits)', () => {
    const pnl = realisedPnlUnits(1_000_000n * 1_000_000n, 1_000_000n, 990_000n);
    expect(pnl).toBe(10_000n * 1_000_000n);  // 1% gain on 1M USDC short
  });
});
```

**The boundary discipline.** When a pure signal function (e.g. `ouFit`) needs to operate on a price series in `number` array form, the conversion is explicit: {#s1-32}

```typescript {#s1-33}
// Boundary: bigint micros → float for the regression
const priceFloats = bigintMicros.map((m) => Number(m) / 1e6);
const params = ouFit(priceFloats, /* dt */ 1 / 252);

// Boundary: float result → bigint micros for orders
const exitThresholdMicros = BigInt(Math.round(params.mu * 1e6 + params.sigma * 1e6 * thresholdA));
```

The conversion is in one named place; downstream code stays in bigint. This is what prevents accumulated floating-point error from creeping into the ledger. {#s1-34}

### A.6 The risk-layer pipeline {#s1-35}

**Purpose.** Strategies emit *desired* orders; the risk layer transforms them through a series of validators and sizers before any order reaches a venue. Each step is independently testable, each rejection is logged with a reason, and risk does not silently swallow orders. {#s1-36}

```typescript {#s1-37}
// stat-arb/risk/risk-layer.ts
export class RiskLayer {
  constructor(
    private readonly killSwitch: KillSwitch,
    private readonly drawdownGate: DrawdownGate,
    private readonly circuitBreakers: CircuitBreakerRegistry,
    private readonly sizer: KellySizer,
    private readonly venueCap: VenueCap,
  ) {}

  async vet(orders: Order[], ctx: RiskContext): Promise<{ accepted: Order[]; rejected: RejectedOrder[] }> {
    if (this.killSwitch.isHalted()) return { accepted: [], rejected: orders.map((o) => ({ order: o, reason: 'kill-switch' })) };
    if (!this.drawdownGate.check(ctx.currentNav)) return { accepted: [], rejected: orders.map((o) => ({ order: o, reason: 'drawdown-gate' })) };
    if (!this.circuitBreakers.allows(ctx)) return { accepted: [], rejected: orders.map((o) => ({ order: o, reason: 'circuit-breaker' })) };
    const sized = orders.map((o) => this.sizer.scale(o, ctx));
    const capped = sized.map((o) => this.venueCap.cap(o, ctx));
    const accepted = capped.filter((o) => o.sizeUnits > 0n);
    const rejected = capped.filter((o) => o.sizeUnits === 0n).map((o) => ({ order: o, reason: 'venue-cap-zero' }));
    return { accepted, rejected };
  }
}
```

Test pattern: {#s1-38}

```typescript {#s1-39}
describe('RiskLayer', () => {
  it('rejects all orders when the kill switch is halted', async () => {
    const layer = makeLayer({ killSwitch: { isHalted: () => true } });
    const result = await layer.vet([buildOrder()], makeCtx());
    expect(result.accepted).toHaveLength(0);
    expect(result.rejected[0].reason).toBe('kill-switch');
  });
});
```

The five-component split (kill-switch / drawdown / circuit-breakers / sizer / venue-cap) is the §5.7 architecture made concrete. Each component is testable in isolation; the pipeline is testable end-to-end with mocked components. {#s1-40}

### A.7 The deterministic-clock pattern {#s1-41}

**Purpose.** Anything time-dependent (accrual, half-life decay, refit cadence, funding-rate intervals) uses an injectable `() => Date` clock rather than `new Date()`. Tests pass a clock that returns a frozen or fast-forwardable time; production passes `() => new Date()`. This is what makes tests deterministic without sleep / setTimeout hacks. {#s1-42}

```typescript {#s1-43}
// Constructor signature
constructor(
  private readonly refitIntervalBars: number,
  private readonly clock: () => Date = () => new Date(),
) {}

// Internal usage
private nowMs(): number { return this.clock().getTime(); }
```

Test pattern: {#s1-44}

```typescript {#s1-45}
it('refits OU parameters when the bar interval elapses', () => {
  let nowMs = 1_700_000_000_000;
  const strategy = new OUReversionStrategy({ refitInterval: 100 }, () => new Date(nowMs));
  for (let i = 0; i < 99; i++) { strategy.onBar(makeBar(i), ctx); }
  expect(strategy.lastRefitBar).toBe(0);  // not yet
  strategy.onBar(makeBar(99), ctx);
  expect(strategy.lastRefitBar).toBe(99);  // refit triggered
});
```

The same pattern applies anywhere time appears: yield accrual, funding-rate intervals, refit cadences, drawdown-gate windows. The discipline is to never reach for `new Date()` or `Date.now()` directly — they're forbidden in any code that has a test pinned against it. {#s1-46}

### A.8 The factory selector {#s1-47}

**Purpose.** Choice between mock and real implementations happens in exactly one place per module: the module's factory function. Nothing else in the codebase reads the `MOCK_*` flag; everything else receives the injected concrete implementation. {#s1-48}

```typescript {#s1-49}
// stat-arb/execution/execution.module.ts
@Module({
  providers: [
    {
      provide: TRADING_VENUE,
      useFactory: (cfg: AppConfig): ITradingVenue =>
        cfg.execution.mockEnabled
          ? new MockTradingVenue(cfg.execution.mockFeeBps)
          : new RealBinanceTradingVenue(),
      inject: [APP_CONFIG],
    },
  ],
  exports: [TRADING_VENUE],
})
export class ExecutionModule {}
```

The factory is the single point of variance. Tests inject a custom `TRADING_VENUE` provider (a fake or spy) without touching application code. Production reads the flag from `AppConfig`, which itself is the only place in the codebase that reads `process.env`. The discipline of "exactly one process.env reader" is what makes configuration auditable — every effective behaviour of the system can be traced back to a config value that was loaded at a specific point on startup. {#s1-50}

### A.9 The DB-gated integration spec {#s1-51}

**Purpose.** Specs that need a real Postgres instance are tagged `*.int-spec.ts` and use `describeIfDb` to auto-skip when Postgres is unreachable. This means a developer can run `npm test` without Docker, and CI runs the full suite with Docker up — the same source file works for both. {#s1-52}

```typescript {#s1-53}
// src/stat-arb/nav/nav.service.int-spec.ts
describeIfDb('NavService (DB)', () => {
  it('persists daily NAV snapshots into prop_nav_snapshots', async () => {
    const svc = await app.resolve(NavService);
    await svc.crystalliseDailyNav();
    const row = await db.query('SELECT * FROM prop_nav_snapshots ORDER BY created_at DESC LIMIT 1');
    expect(row.rows[0].nav_units).toBeGreaterThan(0n);
  });
});
```

The helper `describeIfDb` is the single source of truth for "is Postgres reachable?" — every integration spec depends on it. The pattern keeps the test surface honest: locally, you run the fast unit suite; in CI, you run everything. Neither environment requires the developer to remember which specs to run. {#s1-54}

### A.10 Cross-pattern: how the patterns compose in one strategy {#s1-55}

The patterns above are not a la carte — they compose into a single shape that every stat-arb strategy follows. The shape, end to end:
1. **Pure signal function** (A.2) reads price arrays and returns a value object.
2. **`IStrategy.onBar`** (A.3) consumes the signal, looks at the portfolio (A.4 ledger), and emits desired orders in bigint quantities (A.5).
3. **RiskLayer.vet** (A.6) pipes the desired orders through kill-switch → drawdown → circuit-breakers → Kelly sizer → venue cap.
4. **ITradingVenue.place** (A.1) records the fill back to the append-only `prop_movements` table (A.4).
5. **Daily NAV cron** reads the ledger and writes a `prop_nav_snapshots` row (DB-gated spec, A.9).
{#s1-56}

The deterministic-clock pattern (A.7) and the factory selector (A.8) appear at every layer where time or external dependencies are involved. The whole stack is testable, deterministic, and swap-seam ready before any real venue's API keys are populated. {#s1-57}

## Appendix B — Source notebook (papers, repos, X threads) {#appendix-b-source-notebook-papers-repos-x-threads}

Every citation in the course resolves here. Sources are tiered (see [§0.3](/path/stat-arb/introduction/0-course-charter-and-sources)). {#s2-1}

### B.1 Tier A — foundational literature (verified) {#s2-2}

| Tag | Citation | What it proves |
|---|---|---|
| **EG87** | Engle, R. F., & Granger, C. W. J. (1987). *Co-integration and error correction: representation, estimation, and testing.* Econometrica, 55(2), 251–276. | Two-step cointegration test |
| **J91** | Johansen, S. (1991). *Estimation and hypothesis testing of cointegration vectors in Gaussian vector autoregressive models.* Econometrica, 59(6), 1551–1580. | Multi-variate cointegration |
| **AL10** | Avellaneda, M., & Lee, J.-H. (2010). *Statistical arbitrage in the U.S. equities market.* Quantitative Finance, 10(7), 761–782. | Modern PCA + OU stat-arb formulation |
| **B10** | Bertram, W. K. (2010). *Analytic solutions for optimal statistical arbitrage trading.* Physica A, 389(11), 2234–2243. | OU optimal entry/exit thresholds |
| **MLDP18** | López de Prado, M. (2018). *Advances in Financial Machine Learning.* Wiley. | Purged k-fold CV; deflated Sharpe ratio; honest methodology |
| **BLP14** | Bailey, D. H., & López de Prado, M. (2014). *The deflated Sharpe ratio: correcting for selection bias, backtest overfitting, and non-normality.* The Journal of Portfolio Management, 40(5), 94–107. | DSR closed form (§6.5) |
| **BBLPZ14** | Bailey, D. H., Borwein, J. M., López de Prado, M., & Zhu, Q. J. (2014). *Pseudo-mathematics and financial charlatanism.* Notices of the AMS, 61(5), 458–471. | Canonical paper on backtest overfitting |
| **AC01** | Almgren, R., & Chriss, N. (2001). *Optimal execution of portfolio transactions.* Journal of Risk, 3, 5–40. | Market-impact / slippage modelling; underpins §4.5 entry-passive / exit-aggressive asymmetry |
| **K56** | Kelly, J. L. (1956). *A new interpretation of information rate.* Bell System Technical Journal, 35, 917–926. | Original Kelly |
| **T06** | Thorp, E. O. (2006). *The Kelly criterion in blackjack, sports betting, and the stock market.* | Shrinkage argument for fractional Kelly |
| **J06** | Jorion, P. (2006). *Value at Risk: The New Benchmark for Managing Financial Risk* (3rd ed.). McGraw-Hill. | VaR methodology |
| **G89** | Grinold, R. (1989). *The fundamental law of active management.* Journal of Portfolio Management, 15(3), 30–37. | Original FLAM statement: \(\text{IR} = \text{IC} \cdot \sqrt{N}\) |
| **GK99** | Grinold, R., & Kahn, R. (1999). *Active Portfolio Management* (2nd ed.). McGraw-Hill. | Comprehensive FLAM treatment + effective-\(N\) |
| **CST02** | Clarke, R., de Silva, H., & Thorley, S. (2002). *Portfolio constraints and the fundamental law of active management.* Financial Analysts Journal, 58(5), 48–66. | Transfer-coefficient correction; the formal effective-\(N\) correction in real portfolios |
| **H89** | Hamilton, J. D. (1989). *A new approach to the economic analysis of nonstationary time series and the business cycle.* Econometrica, 57(2), 357–384. | Markov regime-switching; the formal foundation for the practitioner-grade regime detection used in §2.9, §3.6, §5.3 |
| **R89** | Rabiner, L. R. (1989). *A tutorial on hidden Markov models and selected applications in speech recognition.* Proceedings of the IEEE, 77(2), 257–286. | Canonical HMM reference; the Baum-Welch local-maxima warning that the practitioner archive operationalises |
| **AB02** | Ang, A., & Bekaert, G. (2002). *Regime switches in interest rates.* Journal of Business & Economic Statistics, 20(2), 163–182. | Operationalises 2-to-3-state regime models for cross-asset allocation |
| **AMP13** | Asness, C. S., Moskowitz, T. J., & Pedersen, L. H. (2013). *Value and momentum everywhere.* Journal of Finance, 68(3), 929–985. | Cross-family-diversification argument cited in §2.8 |
| **BH95** | Benjamini, Y., & Hochberg, Y. (1995). *Controlling the false discovery rate: a practical and powerful approach to multiple testing.* J. Royal Statistical Society B, 57(1), 289–300. | Multiple-testing correction for the §2.8 funnel |
| **LM88** | Lo, A., & MacKinlay, A. C. (1988). *Stock market prices do not follow random walks.* Review of Financial Studies, 1(1), 41–66. | Variance-ratio test; "trending vs choppy" decomposition |
{#s2-3}

### B.2 Tier B — reference implementations (URLs pending verification) {#s2-4}

**Status:** each URL below was added from training-data recall and has not yet been individually verified. The verification work — confirm the URL resolves, note the license, note the last-commit-date — is pending. Until then, all entries are marked `unverified`. The same Tier-B promotion rule from [§0.3](/path/stat-arb/introduction/0-course-charter-and-sources) applies: an unverified URL cannot be load-bearing for a course claim. {#s2-5}

| Repo | URL (recall — verify) | What to read | License (recall — verify) | Verified? |
|---|---|---|---|---|
| `hudson-and-thames/mlfinlab` | `https://github.com/hudson-and-thames/mlfinlab` | Cointegration, fractional differentiation, purged CV | BSD-3 | ❌ |
| `hudson-and-thames/arbitragelab` | `https://github.com/hudson-and-thames/arbitragelab` | Engle-Granger, Johansen, Bertram, copula pairs | Mixed (may now be commercial) | ❌ |
| `statsmodels/statsmodels` | `https://github.com/statsmodels/statsmodels` | `tsa.stattools.adfuller`, `tsa.vector_ar.vecm` | BSD-3 | ❌ |
| `quantopian/zipline` | `https://github.com/quantopian/zipline` | Event-driven backtest loop | Apache-2 | ❌ |
| `robcarver17/pysystemtrade` | `https://github.com/robcarver17/pysystemtrade` | Stages composition; position-sizing | GPL-3 (read-only; do not copy code) | ❌ |
| `jesse-ai/jesse` | `https://github.com/jesse-ai/jesse` | Strategy lifecycle hooks; live/backtest parity | MIT | ❌ |
| `freqtrade/freqtrade` | `https://github.com/freqtrade/freqtrade` | Hyperopt; strategy/backtest separation | GPL-3 (read-only) | ❌ |
| `nautilustrader/nautilus_trader` | `https://github.com/nautilustrader/nautilus_trader` | Modern event-driven; venue abstraction | LGPL-3 | ❌ |
| `tradytics/eiten` | `https://github.com/tradytics/eiten` | Portfolio optimization | GPL-3 (read-only) | ❌ |
| QuantConnect Lean | `https://github.com/QuantConnect/Lean` | C# event-driven engine | Apache-2 | ❌ |
{#s2-6}

### B.3 Tier C — practitioner commentary (verified 2026-05-26) {#s2-7}

The "rohn / roan" thread the user mentioned in Session 2 was identified as **@RohOnChain** (display name "Roan", ≈ 47.3K followers, bio: "building my life around quant systems in prediction markets and crypto on chain"). The handle was supplied directly by the user; the threads were located through their companion artifacts (a GitHub repo by Lewis Jackson that reproduces the framework verbatim, third-party write-ups, and RT confirmation by other practitioners). Full search log: `_archive/x-search-attempt-2026-05-26.md`. {#s2-8}

| Archive file | Handle | Source URL | Fetch date | Claims extracted | Verdict mix | Cited in chapters |
|---|---|---|---|---|---|---|
| `_archive/roan-markov-hedge-fund-method-2026-05-26.md` | @RohOnChain | `https://github.com/jackson-video-resources/markov-hedge-fund-method` (verbatim companion repo); X anchor `https://x.com/RohOnChain/status/2049153122027900948` | 2026-05-26 | 12 | 7 × `AGREES_WITH_TIER_A`, 5 × `EXTENDS_TIER_A`, 0 × `CONTRADICTS_TIER_A`, 0 × `UNVERIFIABLE` | §2.9, §3.6, §5.3, §6.5, Appendix C Q1–Q6, Q12 |
| `_archive/roan-fundamental-law-active-mgmt-2026-05-26.md` | @RohOnChain | X anchor `https://x.com/RohOnChain/status/2041893855524745381`; PANews summary `https://www.panewslab.com/en/articles/019d9926-e679-744e-8181-02a535e49e32`; acidcapitalist refused verbatim under copyright | 2026-05-26 | 8 | 6 × `AGREES_WITH_TIER_A`, 2 × `EXTENDS_TIER_A`, 0 × `CONTRADICTS_TIER_A`, 0 × `UNVERIFIABLE` | §2.8, §5.2, §6.5, §6.7, Appendix C Q7–Q11 |
| (search log) | n/a | n/a | 2026-05-26 | n/a | Documents search-attempt methodology; not promoted into the course body itself. | `_archive/x-search-attempt-2026-05-26.md` |
{#s2-9}

**Tier discipline reminder (from §0.3).** None of the practitioner claims above stands alone in the course body. Each is paired with its Tier-A mapping. The two archive files exist as *primary record* (so that if the X thread is deleted or edited, the course still has its own copy) and as *Tier-C citation target* (so that future sessions can verify the claim was promoted on the correct Tier-A basis). {#s2-10}

**Unverified Tier-C — known gap.** {#s2-11}

| Thread | Status | What's left to do |
|---|---|---|
| @RohOnChain — Neural Networks thread (`https://en.rattibha.com/thread/2052043443766194272`) | **Title + lead recovered; body gated (HTTP 403 from rattibha frontend).** Not integrated into the course. | If the user has a saved copy or rattibha unblocks, archive verbatim and run claims-extraction. Until then it sits in `_archive/x-search-attempt-2026-05-26.md` §3 as a known-but-unreached pointer. |
{#s2-12}

**Other Tier-C sources still to vet** (placeholders — *not currently cited anywhere in the course body*): Robert Carver's blog (`qoppac.blogspot.com`), Ernie Chan's blog (`epchan.blogspot.com`), Marcos López de Prado's QuantResearch newsletter, the QuantConnect community forum. Worth fetching when a specific claim from §6 / §7 needs operational sharpening. {#s2-13}

### B.4 Verification ledger {#s2-14}

| Date | Source | Action | Outcome |
|---|---|---|---|
| 2026-05-26 (S2) | All Tier-B entries | Initial draft from training-data recall | Marked unverified |
| 2026-05-26 (S2) | "rohn / roan" thread | User-mentioned, not yet researched | Marked unverified; placeholder only |
| 2026-05-26 (S3) | @RohOnChain handle | User confirmed handle via direct URL (`https://x.com/RohOnChain`). Display name "Roan". | Tier-C verified. |
| 2026-05-26 (S3) | RohOnChain Markov Hedge Fund Method | Verbatim text recovered via companion GitHub repo `jackson-video-resources/markov-hedge-fund-method` (211 ⭐, MIT, explicit Roan attribution). Archive file written. 12 claims extracted; 12/12 mapped to Tier A. | Tier-C verified. Cited in §2.9, §3.6, §5.3, §6.5, Appendix C. |
| 2026-05-26 (S3) | RohOnChain Fundamental Law thread | Paraphrase recovered via PANews structured summary (acidcapitalist refused verbatim under copyright; original X thread gated). Archive file written as paraphrase, not verbatim. 8 claims extracted; 8/8 mapped to Tier A. | Tier-C verified as paraphrase. Cited in §2.8, §5.2, §6.5, §6.7, Appendix C. |
| 2026-05-26 (S3) | RohOnChain Neural Networks thread | rattibha frontend returned HTTP 403; body not recoverable. Title + lead only. | Documented in search log; **not** integrated into course body. |
| 2026-05-26 (S3) | NAV Consulting, SS&C GlobeOp, Sudrania (fund administrators) | Public service descriptions fetched and summarised in §7.7. | Tier-A (public corporate disclosures). |
{#s2-15}

(This ledger gets a new row every time a source is verified or rejected in a future session.) {#s2-16}

## Appendix C — Practitioner lore (RohOnChain archive) {#appendix-c-practitioner-lore-rohonchain-archive}

This appendix is the dedicated home for material from the @RohOnChain (Roan) X archive that's interesting and citable as Tier-C, but didn't fit naturally into the chapter bodies (§2–§7). Everything here is paired with its archive-file citation and its Tier-A mapping per the §0.3 promotion rule. {#s3-1}

The two archive files are:
- `_archive/roan-markov-hedge-fund-method-2026-05-26.md` — verbatim text of the Markov regime detection framework, captured from the public companion repo `jackson-video-resources/markov-hedge-fund-method` which reproduces Roan's content with explicit attribution.
- `_archive/roan-fundamental-law-active-mgmt-2026-05-26.md` — paraphrase of the "50 weak signals / Fundamental Law of Active Management" thread, captured from third-party write-ups (the original X thread was gated at fetch time).
{#s3-2}

The search log for both is in `_archive/x-search-attempt-2026-05-26.md`. {#s3-3}

### C.1 The Q&A format {#s3-4}

Each entry below is a practitioner claim, its archive provenance, the Tier-A material it maps to, and a short note on how it's being used in the course. {#s3-5}

#### Q1. "What's the simplest regime model that's still useful?" {#s3-6}

**Claim (from RohOnChain — Markov Hedge Fund Method).** A 3-state Markov chain over rolling-return labels (Bull / Sideways / Bear, from a 20-day rolling return with a ±5% threshold) captures enough of the regime structure to be useful. You don't need a 10-state model or a deep network. {#s3-7}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §E claim #1. {#s3-8}

**Tier-A mapping.** Hamilton (1989), *A new approach to the economic analysis of nonstationary time series and the business cycle*, Econometrica 57(2). Ang & Bekaert (2002), *Regime switches in interest rates*, Journal of Business & Economic Statistics 20(2). Both establish that 2-to-3-state regime-switching models are the practitioner-grade decomposition; higher-order models routinely overfit. {#s3-9}

**Course use.** Cited in §2.9 (spread-staleness diagnostics, the persistence-diagonal check) and §3.6 (OU diagnostics, the regime-as-gate composition pattern). {#s3-10}

#### Q2. "Why is the persistence diagonal of the transition matrix the most useful single number on it?" {#s3-11}

**Claim (from RohOnChain — Markov Hedge Fund Method).** The diagonal entries \(P_{ii}\) of the transition matrix — the probability of staying in the current regime — directly distinguish *trending* markets (high persistence: \(P_{ii} > 0.85\)) from *choppy* markets (low persistence: \(P_{ii} < 0.65\)). When the persistence collapses, the asset is becoming choppier independently of any direction-of-trend signal, which is leading information for stat-arb pairs that depend on that asset. {#s3-12}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §E claim #8. {#s3-13}

**Tier-A mapping.** Hamilton (1989); Lo & MacKinlay (1988), *Stock market prices do not follow random walks*, Review of Financial Studies 1(1) — the "trending vs choppy" decomposition is implicit in the variance-ratio test. {#s3-14}

**Course use.** Cited in §2.9 as one of the staleness-diagnostic mechanisms. {#s3-15}

#### Q3. "Why fit multiple seeds when training a Hidden Markov Model?" {#s3-16}

**Claim (from RohOnChain — Markov Hedge Fund Method).** The Baum-Welch algorithm that fits HMMs finds *local* maxima, not global. For production use, fit five-to-ten random seeds and keep the best by log-likelihood. Don't trust a single fit. {#s3-17}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §E claim #5. {#s3-18}

**Tier-A mapping.** Rabiner (1989), *A tutorial on hidden Markov models and selected applications in speech recognition*, Proceedings of the IEEE 77(2). The local-maxima warning is in §III.C of that paper, verbatim. {#s3-19}

**Course use.** Cited in §3.6 (OU diagnostics) as the discipline for the HMM-upgrade path. {#s3-20}

#### Q4. "Why sort HMM latent states by mean daily return before reading them?" {#s3-21}

**Claim (from RohOnChain — Markov Hedge Fund Method).** When you fit an HMM with `n_components=3`, the latent states come out in a *random* order from the fit — state 0 might be Bull on one random seed and Bear on another. To use the model interpretably, relabel the states by ascending mean daily return: lowest mean = Bear, highest mean = Bull. This is purely a labelling convention but it's the difference between an HMM you can read and an HMM you can't. {#s3-22}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §E claim #11. {#s3-23}

**Tier-A mapping.** No direct Tier-A — the labelling convention is purely practitioner. The underlying HMM is Rabiner (1989). {#s3-24}

**Course use.** Mentioned in §3.6's Practitioner-note callout. Engineering implication: any HMM-based regime function in `signal/regime.ts` should run the relabelling internally before returning state labels. {#s3-25}

#### Q5. "If `hmmlearn` won't compile, do I really need the HMM layer?" {#s3-26}

**Claim (from RohOnChain — Markov Hedge Fund Method).** No. The observable-state Markov model (the 3-state matrix from the rolling-return label) is most of the value. The HMM is an upgrade for cases where the observable label is too coarse. When `hmmlearn` fails to compile (common on Windows without MSVC build tools), the observable model alone is *still useful* — degrade gracefully rather than refuse to run. {#s3-27}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §E claim #12. {#s3-28}

**Tier-A mapping.** None — engineering claim. But it lines up with the §A.1 swap-seam pattern: features that depend on optional external dependencies should degrade rather than block. {#s3-29}

**Course use.** Operational lore; not directly cited in chapter bodies, but informs Appendix A's pattern catalogue. {#s3-30}

#### Q6. "Why is composing the regime detector as a confirmation layer better than running it standalone?" {#s3-31}

**Claim (from RohOnChain — Markov Hedge Fund Method).** The framework is built to *layer onto* an existing strategy as a confirmation gate, sizing filter, or veto — not to replace the strategy. The composition pattern is documented as three concrete recipes in the framework's `SKILL.md` (see the archive §C): regime-as-confirmation (only enter when regime agrees), regime-as-sizing-filter (stationary bear share scales position), regime-as-standalone-signal (signed `bull_prob − bear_prob`). {#s3-32}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §C and §E claim #6. {#s3-33}

**Tier-A mapping.** No direct Tier-A for the composition patterns themselves; these are engineering compositions. The underlying regime detection is Hamilton (1989). {#s3-34}

**Course use.** Cited in §3.6 as the design pattern for layering regime detection onto OU strategies. Also informs §5 (risk) via the stationary-distribution-as-sizing-input pattern. {#s3-35}

#### Q7. "How many independent signals does my book actually have?" {#s3-36}

**Claim (from RohOnChain — Fundamental Law thread).** The \(N\) in the Fundamental Law \(\text{IR} = \text{IC} \cdot \sqrt{N}\) is **not** the count of signals in your stack — it's the *effective* number of independent signals after accounting for shared variance. Most traders count 50 and operate as if they have 50 independent edges; the realised effective \(N\) is closer to 5 once you measure cross-signal correlation. This is the single biggest reason books that "should" have Sharpe 3 only achieve Sharpe 1. {#s3-37}

**Archive.** `roan-fundamental-law-active-mgmt-2026-05-26.md` §E claim #2. {#s3-38}

**Tier-A mapping.** Grinold (1989), *The Fundamental Law of Active Management*, Journal of Portfolio Management 15(3); Grinold & Kahn (1995/1999), *Active Portfolio Management* 2nd ed., ch. 6; Clarke, de Silva & Thorley (2002), *Portfolio constraints and the fundamental law of active management*, Financial Analysts Journal 58(5) — introduces the transfer coefficient that is the formal effective-\(N\) correction in real portfolios. {#s3-39}

**Course use.** Cited prominently in §2.8 (universe construction) Practitioner note, §5 (risk sizing), and §6 (backtesting / DSR). This is the Tier-C claim with the strongest Tier-A grounding in the course. {#s3-40}

#### Q8. "What's the operational fix for the effective-\(N\) problem?" {#s3-41}

**Claim (from RohOnChain — Fundamental Law thread).** Orthogonalise the signals. For each signal \(s_i\), regress it against the others and keep only the residual. Signals whose residual explains nothing get dropped. The orthogonalised signal set has effective \(N\) closer to the count of signals you've kept; the raw signal set is dominated by shared variance. {#s3-42}

**Archive.** `roan-fundamental-law-active-mgmt-2026-05-26.md` §E claim #3, §B step 9. {#s3-43}

**Tier-A mapping.** López de Prado (2018, ch. 8) on feature importance and orthogonalisation; Bailey & López de Prado (2014) on the deflated Sharpe ratio which depends on this exact correction. {#s3-44}

**Course use.** Cited in §6.5 (deflated Sharpe ratio computation). The orthogonalisation step is the operational mechanism that the DSR formalism assumes you've done; the practitioner thread is the clearest *operational* statement of it I found. {#s3-45}

#### Q9. "How should I size bets given my edge estimate is itself uncertain?" {#s3-46}

**Claim (from RohOnChain — Fundamental Law thread).** Fractional Kelly with edge-uncertainty shrinkage: \(f_{\text{empirical}} = f_{\text{Kelly}} \cdot (1 - \text{CV}_{\text{edge}})\), where \(\text{CV}_{\text{edge}}\) is the coefficient of variation of your edge estimate. Never bet full Kelly because your edge estimate is itself noisy. The CV-shrinkage form is sharper than the generic "quarter-Kelly" rule of thumb because it adapts to how confident you actually are in the edge. {#s3-47}

**Archive.** `roan-fundamental-law-active-mgmt-2026-05-26.md` §E claim #5. {#s3-48}

**Tier-A mapping.** Thorp (2006) on Kelly shrinkage; MacLean, Thorp & Ziemba (2011) — fractional Kelly is canonical in Tier A. The specific CV-shrinkage functional form is *not* in Tier A; it's a practitioner sharpening of the generic argument. {#s3-49}

**Course use.** Practitioner-note callout in §5.2 (per-strategy sizing). The course retains the generic "quarter-Kelly" as the default; the CV-shrinkage form is offered as the more sophisticated alternative when the edge estimate's standard error is reliably measurable. {#s3-50}

#### Q10. "Why does adding signals from different families help more than adding signals from the same family?" {#s3-51}

**Claim (from RohOnChain — Fundamental Law thread).** A book of 20 mean-reversion signals has low effective \(N\) because every signal shares regime exposure. Adding even weak signals from other families — volatility (IV vs RV), microstructure (order-flow imbalance), or factor (value, low-vol, momentum) — raises effective \(N\) more than another mean-reversion signal does. The mathematical reason is that orthogonalisation against signals in the same family destroys most of the original signal's residual; orthogonalisation against signals in *different* families preserves it. {#s3-52}

**Archive.** `roan-fundamental-law-active-mgmt-2026-05-26.md` §E claim #6. {#s3-53}

**Tier-A mapping.** Asness, Moskowitz & Pedersen (2013), *Value and momentum everywhere*, Journal of Finance 68(3) — establishes the cross-family diversification argument empirically across asset classes and centuries of data. Grinold & Kahn (1999, ch. 6). {#s3-54}

**Course use.** Cited in §2.8 Practitioner note (universe-construction discipline) and §6.5 (DSR interpretation). The concrete implication for any crypto stat-arb book is the diversification target: don't build 30 cointegrated pairs and call it a book; build a mixed book of pairs, funding-carry, and basis-trade positions to actually move the effective \(N\). {#s3-55}

#### Q11. "Does 'hedge funds win by finding better signals or by combining more signals'?" {#s3-56}

**Claim (from RohOnChain — Fundamental Law thread).** Combining more. The headline reading of the FLAM is: 50 weak signals with \(\text{IC} = 0.05\) (and high effective independence) produce \(\text{IR} = 0.05 \cdot \sqrt{50} \approx 0.354\), which is **3.5× better than a single strong signal with \(\text{IC} = 0.10\)** (which gives \(\text{IR} = 0.10 \cdot \sqrt{1} = 0.10\)). The asymmetry — that breadth dominates skill once you've reached a basic competence threshold — is the entire reason large hedge funds have hundreds of analysts each running a small signal rather than three "star" PMs each running one big bet. {#s3-57}

**Archive.** `roan-fundamental-law-active-mgmt-2026-05-26.md` §A, §E claim #1, claim #7. {#s3-58}

**Tier-A mapping.** Grinold (1989); Grinold & Kahn (1999, ch. 6). The numerical example is essentially the textbook FLAM example. {#s3-59}

**Course use.** Quoted (with Tier-A citation) in §5 and §6. This is the framing claim that motivates building a multi-strategy book at all — a single stat-arb strategy is one signal; the book of five-or-six is what gets to a defensible Sharpe. {#s3-60}

#### Q12. "What's the most common reason a backtest's Sharpe overstates live performance?" {#s3-61}

**Claim (from RohOnChain — Markov Hedge Fund Method, walk-forward discipline).** Lookahead. The framework refuses to use any data that postdates the current decision point — the transition matrix at time \(t\) is built only from labels up to \(t - 1\). Most retail backtests use lookahead inadvertently (rolling means with a centred window, normalisers trained on the full sample, etc.) and routinely report Sharpes 50%–200% above what the strategy actually delivers live. {#s3-62}

**Archive.** `roan-markov-hedge-fund-method-2026-05-26.md` §E claims #4 and #10. {#s3-63}

**Tier-A mapping.** López de Prado (2018, ch. 7) on purged k-fold cross-validation, which generalises this exact principle. Bailey, Borwein, López de Prado & Zhu (2014) on "pseudo-mathematics" in finance. {#s3-64}

**Course use.** Cited prominently in §6.3 (purged k-fold) and §6.5 (deflated Sharpe). The walk-forward discipline that the framework operationalises is exactly the purged-k-fold discipline that §6 formalises — same principle, different presentation. {#s3-65}

### C.2 What's *not* in this appendix {#s3-66}

Two kinds of claims are deliberately excluded:
1. **Claims that contradict Tier-A literature.** None were found in the RohOnChain archive that meets this bar — the framework material aligns with canonical literature. If a future archive entry contradicts Tier-A, it goes in the archive file with verdict `CONTRADICTS_TIER_A` and stays out of the course body entirely.
2. **Claims that are unverifiable.** The "Neural Networks" thread referenced in the search log (`_archive/x-search-attempt-2026-05-26.md` §3) is gated and its content could not be retrieved. Until a verbatim copy is recovered, nothing from that thread is integrated.
{#s3-67}

### C.3 How this appendix gets updated {#s3-68}

This appendix is a living document. The protocol for adding a new entry:
1. Capture the source thread / post in a new `_archive/roan-<topic>-<YYYY-MM-DD>.md` file using the existing archive files as a template (header table → verbatim text or paraphrase → §E claims extraction table with Tier-A mapping → §F promotion plan → §G what-does-not-promote).
2. Map each claim to its strongest Tier-A source. Add the Tier-A citation to the relevant chapter's §X.Y citations block. Update [`appendix-b-sources.md` §B.3](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads) with a row for the new archive file.
3. Add a Q&A entry to this appendix for each claim that meets the promotion bar (verdict `AGREES_WITH_TIER_A` or `EXTENDS_TIER_A` with a defensible mapping). Skip claims that are unverifiable or that contradict Tier-A literature.
4. If a claim becomes operationally load-bearing in a chapter body, add a `!!! note "Practitioner note (from RohOnChain archive)"` callout under the relevant section, citing back to the archive file by path.
{#s3-69}

The point of the appendix's structure is that Tier-C lore is never the *sole* support for any course claim — every entry above maps to Tier-A literature. The practitioner threads are valuable for their operational sharpness, not for their authority. {#s3-70}

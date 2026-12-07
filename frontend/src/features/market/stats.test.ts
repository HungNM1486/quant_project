import assert from "node:assert/strict";
import { test } from "node:test";
import {
  betaAndCorrelation,
  drawdown,
  getRangeStart,
  histogram,
  rebase,
  returnSince,
  summarizeRange,
} from "./stats.ts";
import type { DailyBar } from "./types.ts";

const bars = (closes: number[], first = 1): DailyBar[] =>
  closes.map((close, i) => ({
    time: `2026-01-0${first + i}`,
    open: close,
    high: close,
    low: close,
    close,
    volume: 1,
    turnover: close,
    reference: null,
  }));

test("các phép tính cơ bản", () => {
  assert.deepEqual(
    drawdown(bars([10, 20, 15, 25])).map((p) => p.value),
    [0, 0, -0.25, 0],
  );
  const [a, b] = rebase([bars([5, 10, 20]), bars([4, 2], 2)]);
  assert.deepEqual(
    [a.map((p) => p.value), b.map((p) => p.value)],
    [
      [100, 200],
      [100, 50],
    ],
  );
  assert.deepEqual(
    histogram([-0.5, -0.095, 0.005])
      .map((h) => h.count)
      .filter(Boolean),
    [2, 1],
  );
  assert.equal(getRangeStart("2026-12-07", 12), "2025-12-07");
});

test("so với VNINDEX không bị VN30 cắt ngắn", () => {
  const summary = summarizeRange(
    { name: "AAA", bars: bars([10, 20, 30]) },
    [
      { name: "VNINDEX", bars: bars([100, 100, 100]) },
      { name: "VN30", bars: bars([50, 50], 2) },
    ],
    "0000-00-00",
  );
  assert.equal(summary.totalReturn, 2);
  assert.equal(summary.versusMarket, 2);
});

test("beta, tương quan và lợi suất theo mốc", () => {
  const market = bars([100, 110, 99, 108.9]); // +10%, -10%, +10%
  const stock = bars([100, 120, 96, 115.2]); // đúng gấp đôi
  const result = betaAndCorrelation(stock, market, "0000-00-00")!;
  assert.ok(Math.abs(result.beta - 2) < 1e-9 && Math.abs(result.correlation - 1) < 1e-9);
  assert.equal(returnSince(bars([10, 12, 15]), "2026-01-02"), 0.25);
  assert.equal(returnSince(bars([10, 12]), "2025-12-31"), null);
});

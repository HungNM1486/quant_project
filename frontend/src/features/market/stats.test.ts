import assert from "node:assert/strict";
import { test } from "node:test";
import { drawdown, getRangeStart, histogram, rebase, summarizeRange } from "./stats.ts";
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

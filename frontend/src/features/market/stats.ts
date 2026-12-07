import type { DailyBar, Point, Series } from "./types";

export const RANGES = [
  { key: "3m", label: "3 tháng", months: 3 },
  { key: "6m", label: "6 tháng", months: 6 },
  { key: "1y", label: "1 năm", months: 12 },
  { key: "3y", label: "3 năm", months: 36 },
  { key: "5y", label: "5 năm", months: 60 },
  { key: "all", label: "Tất cả", months: 0 },
];

const TRADING_DAYS_PER_YEAR = 252;

/** Ngày bắt đầu của khoảng, dạng YYYY-MM-DD. months = 0 là toàn bộ. */
export function getRangeStart(lastDate: string, months: number) {
  if (!months) return "0000-00-00";
  const date = new Date(`${lastDate}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() - months);
  return date.toISOString().slice(0, 10);
}

export function dailyReturns(bars: DailyBar[]): Point[] {
  return bars.slice(1).map((bar, i) => ({ time: bar.time, value: bar.close / bars[i].close - 1 }));
}

export function drawdown(bars: DailyBar[]): Point[] {
  let peak = 0;
  return bars.map((bar) => {
    peak = Math.max(peak, bar.close);
    return { time: bar.time, value: bar.close / peak - 1 };
  });
}

/** Quy mọi chuỗi về 100 tại phiên đầu tiên mà tất cả cùng có dữ liệu. */
export function rebase(series: DailyBar[][]): Point[][] {
  const closes = series.map((bars) => new Map(bars.map((bar) => [bar.time, bar.close])));
  const times = series[0].map((bar) => bar.time).filter((time) => closes.every((c) => c.has(time)));
  return closes.map((c) => times.map((time) => ({ time, value: (c.get(time)! / c.get(times[0])!) * 100 })));
}

export function standardDeviation(values: number[]) {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1));
}

/** Các cột rộng 1%, dồn phần vượt quá ±10% vào cột ngoài cùng. */
export function histogram(values: number[]) {
  const buckets = values.map((v) => Math.max(-10, Math.min(9, Math.floor(v * 100))));
  const min = Math.min(...buckets);
  const max = Math.max(...buckets);
  return Array.from({ length: max - min + 1 }, (_, i) => ({
    from: min + i,
    count: buckets.filter((b) => b === min + i).length,
  }));
}

/** Mọi số liệu của một mã trong khoảng bắt đầu từ `from`. */
export function summarizeRange(target: Series, benchmarks: Series[], from: string) {
  const inRange = target.bars.filter((bar) => bar.time >= from);
  const all = [target, ...benchmarks];
  const rebased = rebase(all.map((s) => s.bars.filter((bar) => bar.time >= from)));
  const fall = drawdown(inRange);
  const returns = dailyReturns(target.bars)
    .filter((p) => p.time >= from)
    .map((p) => p.value);
  // so riêng với VNINDEX để không bị VN30 (có từ 2012) cắt ngắn kỳ so sánh
  const market = benchmarks.find((b) => b.name === "VNINDEX");
  const pair = market && rebase([inRange, market.bars]);

  return {
    compared: all.map((s, i) => ({ name: s.name, data: rebased[i] })),
    drawdown: fall,
    returns,
    totalReturn: inRange.at(-1)!.close / inRange[0].close - 1,
    maxDrawdown: Math.min(...fall.map((p) => p.value)),
    volatility: standardDeviation(returns) * Math.sqrt(TRADING_DAYS_PER_YEAR),
    versusMarket: pair?.[0].length ? (pair[0].at(-1)!.value - pair[1].at(-1)!.value) / 100 : null,
  };
}

/** Lợi suất từ phiên cuối cùng không muộn hơn `since` đến nay. null nếu chưa có dữ liệu xa đến vậy. */
export function returnSince(bars: DailyBar[], since: string) {
  const base = bars.findLast((bar) => bar.time <= since);
  return base ? bars.at(-1)!.close / base.close - 1 : null;
}

export function trailingReturns(bars: DailyBar[]) {
  const last = bars.at(-1)!.time;
  const weekAgo = new Date(Date.parse(`${last}T00:00:00Z`) - 7 * 86_400_000).toISOString().slice(0, 10);
  return [
    { label: "1 tuần", value: returnSince(bars, weekAgo) },
    { label: "1 tháng", value: returnSince(bars, getRangeStart(last, 1)) },
    { label: "3 tháng", value: returnSince(bars, getRangeStart(last, 3)) },
    // mốc đầu năm là phiên cuối của năm trước
    { label: "Từ đầu năm", value: returnSince(bars, `${Number(last.slice(0, 4)) - 1}-12-31`) },
    { label: "1 năm", value: returnSince(bars, getRangeStart(last, 12)) },
  ];
}

/** Beta và tương quan của lợi suất ngày so với thị trường, chỉ tính các ngày cả hai cùng có. */
export function betaAndCorrelation(bars: DailyBar[], market: DailyBar[], from: string) {
  const marketReturns = new Map(dailyReturns(market).map((p) => [p.time, p.value]));
  const pairs = dailyReturns(bars)
    .filter((p) => p.time >= from && marketReturns.has(p.time))
    .map((p) => [p.value, marketReturns.get(p.time)!]);
  if (pairs.length < 2) return null;
  const mean = (i: number) => pairs.reduce((sum, pair) => sum + pair[i], 0) / pairs.length;
  const [meanStock, meanMarket] = [mean(0), mean(1)];
  const covariance = pairs.reduce((sum, [s, m]) => sum + (s - meanStock) * (m - meanMarket), 0) / (pairs.length - 1);
  const deviationStock = standardDeviation(pairs.map((p) => p[0]));
  const deviationMarket = standardDeviation(pairs.map((p) => p[1]));
  if (!deviationStock || !deviationMarket) return null;
  return {
    beta: covariance / deviationMarket ** 2,
    correlation: covariance / (deviationStock * deviationMarket),
  };
}

"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { formatDate, formatPercent, formatPrice, formatSigned, priceDirection } from "@/lib/format";
import { getRangeStart, RANGES, summarizeRange } from "../stats";
import type { Benchmark, Quote, Series } from "../types";
import { AnalysisPanel } from "./analysis-panel";
import { SyncButton } from "./sync-button";
import { WatchlistToggle } from "./workspace-shell";

const CandlestickChart = dynamic(() => import("./candlestick-chart").then((m) => m.CandlestickChart), {
  ssr: false,
  loading: () => <p className="center">Đang nạp biểu đồ…</p>,
});

type Props = { quote: Quote; target: Series; benchmarks: Benchmark[] };

export function MarketDashboard({ quote, target, benchmarks }: Props) {
  const params = useSearchParams();
  const range = RANGES.find((r) => r.key === params.get("r")) ?? RANGES[2];
  const { name: symbol, bars } = target;
  const lastDate = bars.at(-1)!.time;
  const from = getRangeStart(lastDate, range.months);
  const summary = useMemo(() => summarizeRange(target, benchmarks, from), [target, benchmarks, from]);

  return (
    <>
      <CandlestickChart
        symbol={symbol}
        bars={bars}
        from={from}
        heading={
          <div className="quote">
            <h1>{symbol}</h1>
            <strong className={priceDirection(quote.change_ratio)}>{formatPrice(quote.close)}</strong>
            <span className={`chip ${priceDirection(quote.change_ratio)}`}>
              {formatSigned(quote.change)} ({formatPercent(quote.change_ratio)})
            </span>
            <small>{formatDate(lastDate)}</small>
          </div>
        }
        actions={
          <>
            <SyncButton symbol={symbol} label="Cập nhật" />
            <WatchlistToggle />
          </>
        }
        footer={
          <fieldset className="ranges" aria-label="Khoảng thời gian">
            {RANGES.map((r) => (
              <button
                type="button"
                key={r.key}
                aria-pressed={r === range}
                onClick={() => window.history.replaceState(null, "", `?r=${r.key}`)}
              >
                {r.label}
              </button>
            ))}
          </fieldset>
        }
      />
      <AnalysisPanel target={target} benchmarks={benchmarks} from={from} rangeLabel={range.label} summary={summary} />
    </>
  );
}

"use client";

import { formatDate, formatPercent, formatPrice, formatSigned, priceDirection } from "@/lib/format";
import type { summarizeRange } from "../stats";
import { ReturnHistogram } from "./return-histogram";
import { CHART_COLORS, TimeSeriesChart } from "./time-series-chart";
import { type PanelTab, useWorkspace } from "./workspace-shell";

const TABS: { key: PanelTab; label: string }[] = [
  { key: "compare", label: "So sánh" },
  { key: "drawdown", label: "Drawdown" },
  { key: "returns", label: "Phân bố lợi suất" },
];

const PLOT_HEIGHT = 190;

const seriesColor = (name: string) =>
  name === "VNINDEX" ? CHART_COLORS.vnindex : name === "VN30" ? CHART_COLORS.vn30 : CHART_COLORS.stock;

type Props = { symbol: string; rangeLabel: string; summary: ReturnType<typeof summarizeRange> };

export function AnalysisPanel({ symbol, rangeLabel, summary }: Props) {
  const { panelTab, setPanelTab, panelOpen, setPanelOpen } = useWorkspace();
  const compared = summary.compared.map((s) => ({ ...s, color: seriesColor(s.name) }));
  const since = compared[0].data[0]?.time;

  return (
    <section className="panel" data-open={panelOpen} aria-label="Phân tích">
      <div className="panel-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            type="button"
            role="tab"
            key={tab.key}
            aria-selected={panelOpen && panelTab === tab.key}
            onClick={() => {
              setPanelTab(tab.key);
              setPanelOpen(true);
            }}
          >
            {tab.label}
          </button>
        ))}
        <span className="tv-spacer" />
        <button type="button" aria-expanded={panelOpen} onClick={() => setPanelOpen(!panelOpen)}>
          {panelOpen ? "Thu gọn" : "Mở rộng"}
        </button>
      </div>

      {panelOpen && (
        <div className="panel-body">
          <dl>
            <div>
              <dt>Lợi suất {rangeLabel.toLowerCase()}</dt>
              <dd className={priceDirection(summary.totalReturn)}>{formatPercent(summary.totalReturn)}</dd>
            </div>
            {summary.versusMarket !== null && (
              <div>
                <dt>Hơn, kém VNINDEX</dt>
                <dd className={priceDirection(summary.versusMarket)}>
                  {formatSigned(summary.versusMarket * 100)} điểm %
                </dd>
              </div>
            )}
            <div>
              <dt>Giảm sâu nhất từ đỉnh</dt>
              <dd>{formatPercent(summary.maxDrawdown)}</dd>
            </div>
            <div>
              <dt>Biến động năm hoá</dt>
              <dd>{formatPrice(summary.volatility * 100)}%</dd>
            </div>
          </dl>

          <div className="panel-plot" role="tabpanel">
            {panelTab === "compare" && (
              <TimeSeriesChart
                label={`Cùng bằng 100 ngày ${since ? formatDate(since) : ""}. Chỉ số không cộng cổ tức.`}
                height={PLOT_HEIGHT}
                lines={compared}
              />
            )}
            {panelTab === "drawdown" && (
              <TimeSeriesChart
                label="Mức giảm so với đỉnh trong kỳ"
                height={PLOT_HEIGHT}
                lines={[{ name: symbol, color: CHART_COLORS.down, data: summary.drawdown }]}
                area
                format={formatPercent}
              />
            )}
            {panelTab === "returns" && <ReturnHistogram returns={summary.returns} />}
          </div>
        </div>
      )}
    </section>
  );
}

"use client";

import {
  formatBillions,
  formatDate,
  formatPercent,
  formatPrice,
  formatSigned,
  formatVolume,
  priceDirection,
} from "@/lib/format";
import { betaAndCorrelation, type summarizeRange, trailingReturns } from "../stats";
import type { DailyBar, Series } from "../types";
import { ReturnHistogram } from "./return-histogram";
import { CHART_COLORS, TimeSeriesChart } from "./time-series-chart";

const RECENT_SESSIONS = 40;

const seriesColor = (name: string) =>
  name === "VNINDEX" ? CHART_COLORS.vnindex : name === "VN30" ? CHART_COLORS.vn30 : CHART_COLORS.stock;

type Figure = { label: string; value: string; tone?: string; hint?: string };

const percentFigure = (label: string, ratio: number | null, hint?: string): Figure =>
  ratio === null
    ? { label, value: "—", hint }
    : { label, value: formatPercent(ratio), tone: priceDirection(ratio), hint };

type Props = {
  target: Series;
  benchmarks: Series[];
  from: string;
  rangeLabel: string;
  summary: ReturnType<typeof summarizeRange>;
};

export function AnalysisPanel({ target, benchmarks, from, rangeLabel, summary }: Props) {
  const { name: symbol, bars } = target;
  const last = bars.at(-1)!;
  const inRange = bars.filter((bar) => bar.time >= from);
  const market = benchmarks.find((b) => b.name === "VNINDEX");
  const relation = market ? betaAndCorrelation(bars, market.bars, from) : null;
  const compared = summary.compared.map((s) => ({ ...s, color: seriesColor(s.name) }));
  const since = compared[0].data[0]?.time;

  const groups: { title: string; figures: Figure[] }[] = [
    {
      title: "Phiên gần nhất",
      figures: [
        { label: "Tham chiếu", value: last.reference ? formatPrice(last.reference) : "—", tone: "flat" },
        { label: "Mở", value: formatPrice(last.open) },
        { label: "Cao", value: formatPrice(last.high) },
        { label: "Thấp", value: formatPrice(last.low) },
        { label: "Khối lượng", value: formatVolume(last.volume) },
        { label: "Giá trị", value: formatBillions(last.turnover), hint: "Giá trị giao dịch" },
      ],
    },
    { title: "Hiệu suất", figures: trailingReturns(bars).map((r) => percentFigure(r.label, r.value)) },
    {
      title: `Trong ${rangeLabel === "Tất cả" ? "toàn bộ" : rangeLabel}`,
      figures: [
        percentFigure("Lợi suất", summary.totalReturn),
        summary.versusMarket === null
          ? { label: "So VNINDEX", value: "—" }
          : {
              label: "So VNINDEX",
              value: `${formatSigned(summary.versusMarket * 100)} điểm`,
              tone: priceDirection(summary.versusMarket),
              hint: "Lợi suất của mã trừ lợi suất của VNINDEX, tính bằng điểm phần trăm",
            },
        { label: "Cao nhất", value: formatPrice(Math.max(...inRange.map((b) => b.high))) },
        { label: "Thấp nhất", value: formatPrice(Math.min(...inRange.map((b) => b.low))) },
        { label: "KL trung bình", value: formatVolume(inRange.reduce((s, b) => s + b.volume, 0) / inRange.length) },
      ],
    },
    {
      title: "Rủi ro",
      figures: [
        {
          label: "Giảm sâu nhất",
          value: formatPercent(summary.maxDrawdown),
          hint: "Mức giảm lớn nhất từ một đỉnh trong kỳ",
        },
        {
          label: "Cách đỉnh",
          value: formatPercent(summary.drawdown.at(-1)!.value),
          hint: "Giá hiện tại so với đỉnh trong kỳ",
        },
        {
          label: "Biến động năm",
          value: `${formatPrice(summary.volatility * 100)}%`,
          hint: "Độ lệch chuẩn lợi suất ngày, quy về một năm",
        },
        {
          label: "Beta",
          value: relation ? formatPrice(relation.beta) : "—",
          hint: "VNINDEX đổi 1% thì mã này thường đổi bao nhiêu %",
        },
        {
          label: "Tương quan",
          value: relation ? formatPrice(relation.correlation) : "—",
          hint: "Mức đi cùng chiều với VNINDEX, từ -1 đến 1",
        },
      ],
    },
  ];

  return (
    <section className="analysis" aria-label="Phân tích">
      <div className="figures">
        {groups.map((group) => (
          <dl key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            {group.figures.map((f) => (
              <div key={f.label} title={f.hint}>
                <dt>{f.label}</dt>
                <dd className={f.tone}>{f.value}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>

      <div className="cells">
        <div className="cell">
          <TimeSeriesChart label={`So sánh, ${since ? formatDate(since) : ""} = 100`} lines={compared} />
        </div>
        <div className="cell">
          <TimeSeriesChart
            label="Drawdown"
            lines={[{ name: symbol, color: CHART_COLORS.down, data: summary.drawdown }]}
            area
            format={formatPercent}
          />
        </div>
        <div className="cell">
          <ReturnHistogram returns={summary.returns} />
        </div>
        <div className="cell">
          <RecentSessions bars={bars.slice(-RECENT_SESSIONS - 1)} />
        </div>
      </div>
    </section>
  );
}

function RecentSessions({ bars }: { bars: DailyBar[] }) {
  const rows = bars
    .slice(1)
    .map((bar, i) => ({ ...bar, change: bar.close / (bar.reference ?? bars[i].close) - 1 }))
    .reverse();

  return (
    <div className="sessions">
      <table>
        <thead>
          <tr>
            <th scope="col">Ngày</th>
            <th scope="col">Đóng</th>
            <th scope="col">+/-</th>
            <th scope="col">Khối lượng</th>
            <th scope="col">Giá trị</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.time}>
              <th scope="row">{formatDate(row.time)}</th>
              <td className={priceDirection(row.change)}>{formatPrice(row.close)}</td>
              <td className={priceDirection(row.change)}>{formatPercent(row.change)}</td>
              <td>{formatVolume(row.volume)}</td>
              <td>{formatBillions(row.turnover)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

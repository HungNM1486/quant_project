"use client";

import {
  formatDate,
  formatMoney,
  formatPercent,
  formatPrice,
  formatSigned,
  formatSignedMoney,
  formatVolume,
  priceDirection,
} from "@/lib/format";
import { betaAndCorrelation, type summarizeRange, trailingReturns } from "../stats";
import type { Benchmark, DailyBar, Series } from "../types";
import { ReturnHistogram } from "./return-histogram";
import { CHART_COLORS, TimeSeriesChart } from "./time-series-chart";

const RECENT_SESSIONS = 40;
/** từ tỷ lệ phiên không khớp lệnh này trở lên thì số liệu rủi ro kém tin cậy */
const IDLE_WARNING = 0.2;
// biểu đồ nhận đơn vị tỷ để trục không phải chia các số hàng nghìn tỷ
const formatBillionUnits = (value: number) => formatMoney(value * 1e9);

const seriesColor = (name: string) =>
  name === "VNINDEX" ? CHART_COLORS.vnindex : name === "VN30" ? CHART_COLORS.vn30 : CHART_COLORS.stock;

type Figure = { label: string; value: string; tone?: string; hint?: string };

const percentFigure = (label: string, ratio: number | null, hint?: string): Figure =>
  ratio === null
    ? { label, value: "—", hint }
    : { label, value: formatPercent(ratio), tone: priceDirection(ratio), hint };

const moneyFigure = (label: string, dong: number | null, hint?: string): Figure =>
  dong === null
    ? { label, value: "—", hint }
    : { label, value: formatSignedMoney(dong), tone: priceDirection(dong), hint };

type Props = {
  target: Series;
  benchmarks: Benchmark[];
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
        { label: "Trung bình", value: last.average_price ? formatPrice(last.average_price) : "—" },
        { label: "KL khớp lệnh", value: formatVolume(last.volume), hint: "Không gồm giao dịch thỏa thuận" },
        { label: "GT khớp lệnh", value: formatMoney(last.turnover), hint: "Không gồm giao dịch thỏa thuận" },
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
        { label: "KL khớp TB", value: formatVolume(inRange.reduce((s, b) => s + b.volume, 0) / inRange.length) },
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
    {
      title: "Dòng tiền",
      figures: [
        moneyFigure("Ngoại ròng phiên", last.foreign_net_value, "Khối ngoại mua trừ bán, phiên gần nhất"),
        moneyFigure("Ngoại ròng kỳ", summary.foreignNet, "Khối ngoại mua trừ bán, cộng cả kỳ đang chọn"),
        {
          label: "Room ngoại",
          // nguồn trả số âm khi khối ngoại đã giữ vượt giới hạn
          value: !last.foreign_room ? "—" : last.foreign_room < 0 ? "Hết room" : formatVolume(last.foreign_room),
          hint: "Số cổ phiếu khối ngoại còn được mua",
        },
        moneyFigure("Tự doanh phiên", last.proprietary_net_value, "Tự doanh mua trừ bán, phiên gần nhất"),
        moneyFigure("Tự doanh kỳ", summary.proprietaryNet, "Cộng cả kỳ đang chọn. Dữ liệu có từ 25/12/2019"),
        { label: "Thỏa thuận", value: last.negotiated_value === null ? "—" : formatMoney(last.negotiated_value) },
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
      {summary.idleShare >= IDLE_WARNING && (
        <p className="warning" role="note">
          Mã ít giao dịch: {Math.round(summary.idleShare * 100)}% phiên trong kỳ không khớp lệnh, nên beta, tương quan
          và biến động kém tin cậy.
        </p>
      )}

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
          <TimeSeriesChart
            label="Khối ngoại mua ròng lũy kế"
            lines={[
              {
                name: symbol,
                color: CHART_COLORS.stock,
                data: summary.foreignFlow.map((p) => ({ time: p.time, value: p.value / 1e9 })),
              },
            ]}
            format={formatBillionUnits}
          />
        </div>
        <div className="cell">
          <ReturnHistogram returns={summary.returns} />
        </div>
        <div className="cell wide">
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
            <th scope="col">KL khớp</th>
            <th scope="col">GT khớp</th>
            <th scope="col">Ngoại ròng</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.time}>
              <th scope="row">{formatDate(row.time)}</th>
              <td className={priceDirection(row.change)}>{formatPrice(row.close)}</td>
              <td className={priceDirection(row.change)}>{formatPercent(row.change)}</td>
              <td>{formatVolume(row.volume)}</td>
              <td>{formatMoney(row.turnover)}</td>
              <td className={priceDirection(row.foreign_net_value ?? 0)}>
                {row.foreign_net_value === null ? "—" : formatSignedMoney(row.foreign_net_value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

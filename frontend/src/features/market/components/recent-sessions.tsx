"use client";

import { type PointerEvent, useState } from "react";
import {
  formatDate,
  formatMoney,
  formatPercent,
  formatPrice,
  formatSignedMoney,
  formatVolume,
  priceDirection,
} from "@/lib/format";
import type { DailyBar } from "../types";

type Row = DailyBar & { change: number };

const formatForeign = (value: number | null) => (value === null ? "—" : formatSignedMoney(value));

/** Các phiên gần nhất: bốn biểu đồ con chung trục ngày, hoặc bảng số. `bars` thừa một phiên đầu để tính thay đổi. */
export function RecentSessions({ bars }: { bars: DailyBar[] }) {
  const [table, setTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const rows: Row[] = bars
    .slice(1)
    .map((bar, i) => ({ ...bar, change: bar.close / (bar.reference ?? bars[i].close) - 1 }));
  const active = Math.min(hover ?? rows.length - 1, rows.length - 1);
  const shown = rows[active];

  const point = (event: PointerEvent<HTMLDivElement>) => {
    // đo theo vùng vẽ, không tính cột nhãn bên trái; ra ngoài mép thì giữ phiên đầu hoặc cuối
    const { left, width } = event.currentTarget.querySelector(".columns-plot")!.getBoundingClientRect();
    setHover(Math.max(0, Math.floor(((event.clientX - left) / width) * rows.length)));
  };

  return (
    <figure>
      <figcaption>
        <h2>{rows.length} phiên gần nhất</h2>
        <p className="legend">
          {!table && shown && (
            <span>
              {formatDate(shown.time)} · KL khớp <b>{formatVolume(shown.volume)}</b>
            </span>
          )}
          <button type="button" className="view-toggle" onClick={() => setTable(!table)}>
            {table ? "Xem biểu đồ" : "Xem bảng"}
          </button>
        </p>
      </figcaption>
      {table || !shown ? (
        <SessionTable rows={rows} />
      ) : (
        <div className="panes" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setHover(null)}>
          <Pane label="Đóng" value={formatPrice(shown.close)} tone={priceDirection(shown.change)}>
            <PriceLine rows={rows} active={active} />
          </Pane>
          <Pane label="+/-" value={formatPercent(shown.change)} tone={priceDirection(shown.change)}>
            <Columns
              rows={rows}
              active={active}
              value={(r) => r.change}
              tone={(r) => priceDirection(r.change)}
              signed
            />
          </Pane>
          <Pane label="GT khớp" value={formatMoney(shown.turnover)}>
            <Columns rows={rows} active={active} value={(r) => r.turnover} tone={(r) => priceDirection(r.change)} />
          </Pane>
          <Pane
            label="Ngoại ròng"
            value={formatForeign(shown.foreign_net_value)}
            tone={priceDirection(shown.foreign_net_value ?? 0)}
          >
            <Columns
              rows={rows}
              active={active}
              value={(r) => r.foreign_net_value ?? 0}
              tone={(r) => priceDirection(r.foreign_net_value ?? 0)}
              signed
            />
          </Pane>
          <div className="pane">
            <span />
            <div className="axis">
              <span>{formatDate(rows[0].time)}</span>
              <span>{formatDate(rows.at(-1)!.time)}</span>
            </div>
          </div>
        </div>
      )}
    </figure>
  );
}

function Pane(props: { label: string; value: string; tone?: string; children: React.ReactNode }) {
  return (
    <div className="pane">
      <p>
        {props.label}
        <b className={props.tone}>{props.value}</b>
      </p>
      {props.children}
    </div>
  );
}

type ColumnsProps = {
  rows: Row[];
  active: number;
  value: (row: Row) => number;
  tone: (row: Row) => string;
  /** có số âm: cột mọc từ đường giữa */
  signed?: boolean;
};

function Columns({ rows, active, value, tone, signed }: ColumnsProps) {
  const top = Math.max(...rows.map((row) => Math.abs(value(row))));
  return (
    <div className={signed ? "columns-plot signed" : "columns-plot"}>
      {rows.map((row, i) => {
        const height = top ? (Math.abs(value(row)) / top) * (signed ? 50 : 100) : 0;
        const bottom = signed ? (value(row) < 0 ? 50 - height : 50) : 0;
        return (
          <div key={row.time} data-active={i === active}>
            <span className={tone(row)} style={{ height: `${height}%`, bottom: `${bottom}%` }} />
          </div>
        );
      })}
    </div>
  );
}

/** Giá vẽ bằng đường: cột phải bắt đầu từ 0 nên không thấy được dao động */
function PriceLine({ rows, active }: { rows: Row[]; active: number }) {
  const low = Math.min(...rows.map((row) => row.close));
  const range = Math.max(...rows.map((row) => row.close)) - low || 1;
  const points = rows.map((row, i) => `${i + 0.5},${95 - ((row.close - low) / range) * 90}`).join(" ");
  return (
    // div bọc ngoài: svg đặt thẳng vào lưới sẽ tự cao theo tỷ lệ viewBox và kéo giãn cả ô
    <div className="price-line">
      <svg viewBox={`0 0 ${rows.length} 100`} preserveAspectRatio="none" aria-hidden="true">
        <line x1={active + 0.5} x2={active + 0.5} y1="0" y2="100" />
        <polyline points={points} />
      </svg>
    </div>
  );
}

function SessionTable({ rows }: { rows: Row[] }) {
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
          {rows.toReversed().map((row) => (
            <tr key={row.time}>
              <th scope="row">{formatDate(row.time)}</th>
              <td className={priceDirection(row.change)}>{formatPrice(row.close)}</td>
              <td className={priceDirection(row.change)}>{formatPercent(row.change)}</td>
              <td>{formatVolume(row.volume)}</td>
              <td>{formatMoney(row.turnover)}</td>
              <td className={priceDirection(row.foreign_net_value ?? 0)}>{formatForeign(row.foreign_net_value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

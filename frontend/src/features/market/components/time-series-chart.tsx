"use client";

import {
  AreaSeries,
  ColorType,
  createChart,
  type IChartApi,
  type ISeriesApi,
  LineSeries,
  type SeriesType,
} from "lightweight-charts";
import { useEffect, useRef, useState } from "react";
import { formatDate, formatPrice } from "@/lib/format";
import type { Point } from "../types";

// canvas không đọc được biến CSS, giữ khớp với globals.css
export const CHART_COLORS = {
  stock: "#4c82fb",
  vnindex: "#c98500",
  vn30: "#d55181",
  proprietary: "#d95926",
  up: "#2ebd85",
  down: "#f6465d",
  flat: "#f0b90b",
  surface: "#11141b",
  grid: "#1b1f2a",
  line: "#222734",
  text: "#8b93a5",
};

export type ChartLine = { name: string; color: string; data: Point[] };

type Props = {
  label: string;
  lines: ChartLine[];
  area?: boolean;
  format?: (v: number) => string;
};

export function TimeSeriesChart({ label, lines, area, format = formatPrice }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ time: string; items: [string, string, string][] } | null>(null);

  useEffect(() => {
    const chart: IChartApi = createChart(box.current!, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: CHART_COLORS.text,
        attributionLogo: false, // ghi nguồn bằng chữ ở cuối bảng giá
        fontFamily: getComputedStyle(document.body).fontFamily,
      },
      grid: { vertLines: { visible: false }, horzLines: { color: CHART_COLORS.grid } },
      rightPriceScale: { borderVisible: false },
      timeScale: {
        borderVisible: false,
        minBarSpacing: 0.05,
        // 0 là mốc năm, 1 là mốc tháng, còn lại là ngày
        tickMarkFormatter: (time: unknown, type: number) => {
          const [year, month, day] = String(time).split("-");
          return type === 0 ? year : type === 1 ? `${month}/${year}` : `${day}/${month}`;
        },
      },
      localization: { locale: "vi-VN", dateFormat: "dd/MM/yyyy" },
    });
    const named: [ISeriesApi<SeriesType>, string, string, (v: number) => string][] = [];

    for (const line of lines) {
      const options = {
        lineWidth: 2 as const,
        priceLineVisible: false,
        lastValueVisible: true,
        priceFormat: { type: "custom" as const, formatter: format },
      };
      const series = area
        ? chart.addSeries(AreaSeries, {
            ...options,
            lineColor: line.color,
            topColor: `${line.color}08`,
            bottomColor: `${line.color}55`,
          })
        : chart.addSeries(LineSeries, { ...options, color: line.color });
      series.setData(line.data);
      named.push([series, line.name, line.color, format]);
    }

    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((event) => {
      if (!event.time) return setHover(null);
      const items: [string, string, string][] = [];
      for (const [series, name, color, show] of named) {
        const point = event.seriesData.get(series) as { value?: number } | undefined;
        if (point?.value !== undefined) items.push([name, show(point.value), color]);
      }
      setHover({ time: formatDate(String(event.time)), items });
    });

    return () => chart.remove();
  }, [lines, area, format]);

  return (
    <figure>
      <figcaption>
        <h2>{label}</h2>
        <p className="legend">
          {hover ? (
            <>
              <span>{hover.time}</span>
              {hover.items.map(([name, value, color]) => (
                <span key={name}>
                  {color && <i style={{ background: color }} />}
                  {name} <b>{value}</b>
                </span>
              ))}
            </>
          ) : (
            lines.map((line) => (
              <span key={line.name}>
                <i style={{ background: line.color }} />
                {line.name}
              </span>
            ))
          )}
        </p>
      </figcaption>
      <div ref={box} className="plot" />
    </figure>
  );
}

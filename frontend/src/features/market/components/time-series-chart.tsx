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

export const CHART_COLORS = { stock: "#3987e5", vnindex: "#c98500", vn30: "#d55181", up: "#22b573", down: "#ef5361" };

export type ChartLine = { name: string; color: string; data: Point[] };

type Props = {
  height: number;
  label: string;
  lines: ChartLine[];
  area?: boolean;
  format?: (v: number) => string;
};

export function TimeSeriesChart({ height, label, lines, area, format = formatPrice }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ time: string; items: [string, string, string][] } | null>(null);

  useEffect(() => {
    const chart: IChartApi = createChart(box.current!, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#8d9db3",
        fontFamily: getComputedStyle(document.body).fontFamily,
      },
      grid: { vertLines: { visible: false }, horzLines: { color: "#1f2a3c" } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, minBarSpacing: 0.05 },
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
      <div ref={box} style={{ height }} />
    </figure>
  );
}

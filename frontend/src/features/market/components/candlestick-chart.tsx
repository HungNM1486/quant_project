"use client";

// klinecharts dùng window ngay khi import, nên file này chỉ được nạp ở trình duyệt (ssr: false).
import {
  type CandleType,
  type Chart,
  dispose,
  getSupportedIndicators,
  init,
  type KLineData,
  type OverlayMode,
  registerLocale,
  utils,
} from "klinecharts";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { formatVolume } from "@/lib/format";
import { AXIS_TYPES, CANDLE_TYPES, PRICE_INDICATORS, TEXT_OVERLAYS } from "../chart-tools";
import { type DailyBar, INDEX_SYMBOLS } from "../types";
import { ChartIcon } from "./chart-icons";
import { DrawingRail } from "./drawing-rail";
import { IndicatorDialog } from "./indicator-dialog";
import { CHART_COLORS } from "./time-series-chart";
import { NARROW_SCREEN } from "./workspace-shell";
import "./candlestick-chart.css";

registerLocale("vi-VN", {
  time: "Ngày: ",
  open: "Mở: ",
  high: "Cao: ",
  low: "Thấp: ",
  close: "Đóng: ",
  volume: "KL khớp: ",
  change: "Thay đổi: ",
  turnover: "Giá trị: ",
  second: "giây",
  minute: "phút",
  hour: "giờ",
  day: " ngày",
  week: "tuần",
  month: "tháng",
  year: "năm",
});

type Settings = {
  indicators: string[];
  candleType: CandleType;
  axisType: keyof typeof AXIS_TYPES;
  magnet: OverlayMode;
};

const DEFAULT_SETTINGS: Settings = {
  indicators: ["MA", "VOL"],
  candleType: "candle_solid",
  axisType: "normal",
  magnet: "normal",
};
const STORAGE_KEY = "candlestick-settings";
const CANDLE_PANE = "candle_pane";
const SMALL_CHART = `${NARROW_SCREEN}, (max-height: 800px)`;

function loadSettings(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** 13951.5 thành 13.951,5 như phần còn lại của trang */
const toVietnameseNumber = (value: string | number) => {
  const [integer, decimals] = String(value).split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimals === undefined ? grouped : `${grouped},${decimals}`;
};

/** klinecharts đặt font riêng ở từng loại chữ, nên phải ghi đè mọi khoá `family` và `textFamily` */
function fontStyles(styles: object, family: string): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(styles).flatMap(([key, value]): [string, unknown][] => {
      if (/family$/i.test(key)) return [[key, family]];
      if (!value || typeof value !== "object" || Array.isArray(value)) return [];
      const nested = fontStyles(value, family);
      return Object.keys(nested).length ? [[key, nested]] : [];
    }),
  );
}

function toKLineData(bars: DailyBar[]): KLineData[] {
  return bars.map((bar) => ({
    timestamp: Date.parse(`${bar.time}T00:00:00Z`),
    open: bar.open,
    high: bar.high,
    low: bar.low,
    close: bar.close,
    volume: bar.volume,
    // chỉ dùng cho AVP (= turnover / volume): phải theo giá điều chỉnh như nến, không phải tiền thật
    turnover: (bar.average_price ?? bar.close) * bar.volume,
  }));
}

type Props = {
  symbol: string;
  bars: DailyBar[];
  from: string;
  /** Nội dung của trang đặt vào thanh trên và thanh dưới của biểu đồ */
  heading: ReactNode;
  actions: ReactNode;
  footer: ReactNode;
};

export function CandlestickChart({ symbol, bars, from, heading, actions, footer }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const barsRef = useRef(bars);
  const frame = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [settings, setSettings] = useState(loadSettings);
  const [locked, setLocked] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { indicators, candleType, axisType, magnet } = settings;

  // AVP = giá trị / khối lượng, không có nghĩa với chỉ số (đơn vị là điểm)
  const available = getSupportedIndicators().filter((name) => name !== "AVP" || !INDEX_SYMBOLS.includes(symbol));
  const shown = indicators.filter((name) => available.includes(name));
  const subPanes = shown.filter((name) => !PRICE_INDICATORS.includes(name)).length;

  const update = (change: Partial<Settings>) => {
    const next = { ...settings, ...change };
    setSettings(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  useEffect(() => {
    const element = box.current!;
    const chart = init(element, {
      locale: "vi-VN",
      timezone: "Asia/Ho_Chi_Minh",
      styles: "dark",
      thousandsSeparator: { format: toVietnameseNumber },
      layout: { barSpaceLimit: { min: 0.1, max: 50 }, pane: { height: window.innerHeight <= 800 ? 40 : 64 } },
      formatter: {
        formatDate: ({ dateTimeFormat, timestamp, template, type }) => {
          // trục ngang theo thứ tự ngày/tháng như phần còn lại của trang
          const axisTemplate = template.replace("YYYY-MM", "MM/YYYY").replace("MM-DD", "DD/MM");
          return utils.formatDate(dateTimeFormat, timestamp, type === "xAxis" ? axisTemplate : "DD/MM/YYYY");
        },
        // "Tr", "T" như bảng giá thay cho "M", "B"
        formatBigNumber: (value) => (Number.isFinite(Number(value)) ? formatVolume(Number(value)) : String(value)),
      },
    })!;
    const { up, down, flat, grid, line, text } = CHART_COLORS;
    const colors = { upColor: up, downColor: down, noChangeColor: flat };
    const axis = { axisLine: { color: line }, tickLine: { color: line }, tickText: { color: text } };
    chart.setStyles({
      candle: {
        bar: {
          ...colors,
          upBorderColor: colors.upColor,
          downBorderColor: colors.downColor,
          upWickColor: colors.upColor,
          downWickColor: colors.downColor,
          noChangeBorderColor: flat,
          noChangeWickColor: flat,
        },
        // bỏ nhãn đỉnh vì nó đè lên dòng số liệu; giá cao nhất đã có ở bảng phân tích
        priceMark: { last: colors, high: { show: false } },
      },
      indicator: { ohlc: colors },
      grid: { horizontal: { color: grid }, vertical: { color: grid } },
      xAxis: axis,
      yAxis: axis,
      separator: { color: line },
    });
    // màn hình hẹp hoặc thấp: dòng số liệu đè lên nến, chỉ hiện khi rê hoặc chạm
    if (window.matchMedia(SMALL_CHART).matches) {
      chart.setStyles({
        candle: { tooltip: { showRule: "follow_cross" } },
        indicator: { tooltip: { showRule: "follow_cross" } },
      });
    }
    chart.setStyles(fontStyles(chart.getStyles(), getComputedStyle(document.body).fontFamily));
    chart.setSymbol({ ticker: symbol, pricePrecision: 2, volumePrecision: 0 });
    chart.setPeriod({ type: "day", span: 1 });
    chart.setDataLoader({
      getBars: ({ type, callback }) => callback(type === "init" ? toKLineData(barsRef.current) : [], false),
    });
    chartRef.current = chart;
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(element);
    return () => {
      observer.disconnect();
      dispose(element);
      chartRef.current = null;
    };
  }, [symbol]);

  useEffect(() => {
    const closeMenus = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      for (const menu of frame.current!.querySelectorAll("details[open]")) {
        if (event instanceof KeyboardEvent || !menu.contains(event.target as Node)) menu.removeAttribute("open");
      }
    };
    document.addEventListener("pointerdown", closeMenus);
    document.addEventListener("keydown", closeMenus);
    return () => {
      document.removeEventListener("pointerdown", closeMenus);
      document.removeEventListener("keydown", closeMenus);
    };
  }, []);

  const showRange = useCallback(() => {
    const chart = chartRef.current;
    const width = chart?.getSize(CANDLE_PANE, "main")?.width;
    if (!chart || !width) return;
    const count = barsRef.current.filter((bar) => bar.time >= from).length;
    chart.setOffsetRightDistance(8);
    chart.setBarSpace(Math.min(50, Math.max(0.1, (width - 8) / Math.max(count, 1))));
    chart.scrollToRealTime();
  }, [from]);

  // đồng bộ xong thì nạp lại dữ liệu, giữ nguyên hình đã vẽ
  useEffect(() => {
    barsRef.current = bars;
    chartRef.current?.resetData();
  }, [bars]);

  useEffect(() => {
    const frame = requestAnimationFrame(showRange);
    return () => cancelAnimationFrame(frame);
  }, [showRange]);

  const shownKey = shown.join(",");
  useEffect(() => {
    const chart = chartRef.current!;
    const wanted = shownKey ? shownKey.split(",") : [];
    const existing = chart.getIndicators().map((indicator) => indicator.name);
    for (const name of existing.filter((n) => !wanted.includes(n))) chart.removeIndicator({ name });
    for (const name of wanted.filter((n) => !existing.includes(n))) {
      const options = { name, ...(name === "MA" && { calcParams: [20, 50] }) };
      if (PRICE_INDICATORS.includes(name)) chart.createIndicator({ ...options, paneId: CANDLE_PANE }, true);
      else chart.createIndicator(options);
    }
  }, [shownKey]);

  useEffect(() => {
    chartRef.current!.setStyles({ candle: { type: candleType } });
  }, [candleType]);

  useEffect(() => {
    // màn hình rộng và cao: chừa khoảng trên cho dòng số liệu để không đè lên nến
    const top = window.matchMedia(SMALL_CHART).matches ? 0.15 : 0.5;
    chartRef.current!.overrideYAxis({ paneId: CANDLE_PANE, name: axisType, gap: { top, bottom: 0.08 } });
  }, [axisType]);

  const draw = (name: string) => {
    const text = TEXT_OVERLAYS.includes(name) ? window.prompt("Nội dung") : undefined;
    if (text === null) return;
    chartRef.current!.createOverlay({ name, mode: magnet, extendData: text });
  };

  const takeSnapshot = () => {
    const link = document.createElement("a");
    link.href = chartRef.current!.getConvertPictureUrl(true, "png", CHART_COLORS.surface);
    link.download = `${symbol}.png`;
    link.click();
  };

  const axisToggle = (type: "percentage" | "logarithm", label: string) => (
    <button
      type="button"
      className="tv-button"
      title={`Trục giá: ${AXIS_TYPES[type]}`}
      aria-pressed={axisType === type}
      onClick={() => update({ axisType: axisType === type ? "normal" : type })}
    >
      {label}
    </button>
  );

  return (
    <figure ref={frame} className="tv" aria-label={`Biểu đồ nến ${symbol}`}>
      <div className="tv-top" role="toolbar" aria-label="Biểu đồ">
        {heading}
        <details name="tv-menu">
          <summary
            className="tv-icon"
            title={`Kiểu nến: ${CANDLE_TYPES[candleType as keyof typeof CANDLE_TYPES]}`}
            aria-label="Kiểu nến"
          >
            <ChartIcon name="candle" />
          </summary>
          <div className="tv-menu">
            {Object.entries(CANDLE_TYPES).map(([type, label]) => (
              <button
                type="button"
                className="tv-item"
                key={type}
                aria-pressed={type === candleType}
                onClick={(e) => {
                  e.currentTarget.closest("details")!.open = false;
                  update({ candleType: type as CandleType });
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </details>
        <button type="button" className="tv-button" onClick={() => dialog.current!.showModal()}>
          <ChartIcon name="indicators" />
          Chỉ báo ({shown.length})
        </button>
        <span className="tv-spacer" />
        <button type="button" className="tv-icon" title="Chụp ảnh" aria-label="Chụp ảnh" onClick={takeSnapshot}>
          <ChartIcon name="camera" />
        </button>
        <button
          type="button"
          className="tv-icon"
          title="Toàn màn hình"
          aria-label="Toàn màn hình"
          onClick={() => (document.fullscreenElement ? document.exitFullscreen() : frame.current!.requestFullscreen())}
        >
          <ChartIcon name="fullscreen" />
        </button>
        {actions}
      </div>

      <div className="tv-body">
        <DrawingRail
          magnet={magnet}
          locked={locked}
          hidden={hidden}
          onDraw={draw}
          onMagnet={(mode) => {
            update({ magnet: mode });
            chartRef.current!.overrideOverlay({ mode });
          }}
          onToggleLock={() => {
            chartRef.current!.overrideOverlay({ lock: !locked });
            setLocked(!locked);
          }}
          onToggleHidden={() => {
            chartRef.current!.overrideOverlay({ visible: hidden });
            setHidden(!hidden);
          }}
          onClear={() => chartRef.current!.removeOverlay()}
        />
        <div className="tv-canvas">
          <div
            ref={box}
            className="candles"
            style={{ "--chart-min": `${170 + Math.max(0, subPanes - 1) * 66}px` } as CSSProperties}
          />
        </div>
      </div>

      <div className="tv-bottom">
        {footer}
        <span className="tv-spacer" />
        {axisToggle("percentage", "%")}
        {axisToggle("logarithm", "log")}
      </div>

      <IndicatorDialog
        ref={dialog}
        available={available}
        selected={shown}
        onToggle={(name, checked) =>
          update({ indicators: checked ? [...indicators, name] : indicators.filter((n) => n !== name) })
        }
      />
    </figure>
  );
}

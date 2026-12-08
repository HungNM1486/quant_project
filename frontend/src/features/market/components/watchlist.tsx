"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatMoney, formatPercent, formatPrice, priceDirection } from "@/lib/format";
import { INDEX_SYMBOLS, type Quote } from "../types";
import { SyncButton } from "./sync-button";

// dựng dần theo cuộn, vì cả nghìn dòng làm trang nặng và gõ tìm bị khựng
const PAGE = 100;
const COLUMNS = [
  { key: "symbol", label: "Mã" },
  { key: "close", label: "Giá" },
  { key: "change_ratio", label: "+/-" },
  { key: "turnover", label: "GT" },
] as const;
const LIQUIDITY = [
  { value: 0, label: "Tất cả" },
  { value: 1e9, label: "≥ 1 tỷ" },
  { value: 1e10, label: "≥ 10 tỷ" },
];

export function Watchlist({ quotes, onNavigate }: { quotes: Quote[]; onNavigate: () => void }) {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const current = String(useParams().symbol ?? "").toUpperCase();
  const query = useSearchParams().toString();
  const href = (symbol: string) => `/${symbol}${query && `?${query}`}`;

  const [sort, setSort] = useState<{ key: (typeof COLUMNS)[number]["key"]; descending: boolean }>({
    key: "turnover",
    descending: true,
  });
  const [floor, setFloor] = useState(0);
  const [limit, setLimit] = useState(PAGE);
  const body = useRef<HTMLDivElement>(null);

  const term = search.trim().toUpperCase();
  const matches = quotes.filter((q) => q.symbol.includes(term));
  const indices = matches.filter((q) => INDEX_SYMBOLS.includes(q.symbol));
  // đang gõ tìm thì bỏ lọc thanh khoản, để mã nào cũng tìm được
  const stocks = matches
    .filter((q) => !INDEX_SYMBOLS.includes(q.symbol) && (term !== "" || q.average_turnover >= floor))
    .sort((a, b) => {
      const order = sort.key === "symbol" ? a.symbol.localeCompare(b.symbol) : (a[sort.key] ?? 0) - (b[sort.key] ?? 0);
      return sort.descending ? -order : order;
    });
  // shortcut: mã đang xem nằm sâu thì dựng cả đoạn phía trên (tối đa ~1500 dòng); cần nhẹ hơn thì ảo hóa danh sách
  const visible = stocks.slice(0, Math.max(limit, stocks.findIndex((q) => q.symbol === current) + 1));
  const fromTop = () => {
    setLimit(PAGE);
    body.current?.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (current) body.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
  }, [current]);
  const canAdd = /^[A-Z0-9]{3,10}$/.test(term) && !quotes.some((q) => q.symbol === term);

  const renderGroup = (title: string, group: Quote[]) =>
    group.length > 0 && (
      <>
        <h2>{title}</h2>
        <ul>
          {group.map((q) => (
            <li key={q.symbol}>
              <Link href={href(q.symbol)} onClick={onNavigate} aria-current={q.symbol === current ? "page" : undefined}>
                <b>{q.symbol}</b>
                <span className={priceDirection(q.change_ratio)}>{formatPrice(q.close)}</span>
                <span className={priceDirection(q.change_ratio)}>{formatPercent(q.change_ratio)}</span>
                <span className="volume">{formatMoney(q.turnover)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    );

  return (
    <nav className="watchlist" aria-label="Bảng giá">
      <div className="watchlist-title">
        <h2>Bảng giá</h2>
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            fromTop();
          }}
          onKeyDown={(e) => {
            const first = matches.find((q) => q.symbol === term) ?? indices[0] ?? stocks[0];
            if (e.key !== "Enter" || !term || !first) return;
            router.push(href(first.symbol));
            setSearch("");
            onNavigate();
          }}
          placeholder="Tìm hoặc thêm mã…"
          aria-label="Tìm hoặc thêm mã"
          maxLength={10}
        />
      </div>
      <div className="watchlist-head">
        {canAdd && <SyncButton key={term} symbol={term} label={`Tải ${term} từ Fireant`} />}
        <fieldset className="ranges" aria-label="Lọc thanh khoản trung bình 20 phiên">
          {LIQUIDITY.map((option) => (
            <button
              type="button"
              key={option.value}
              aria-pressed={floor === option.value}
              title="Giá trị khớp lệnh trung bình 20 phiên"
              onClick={() => {
                setFloor(option.value);
                fromTop();
              }}
            >
              {option.label}
            </button>
          ))}
        </fieldset>
        <div className="columns">
          {COLUMNS.map((column) => (
            <button
              type="button"
              key={column.key}
              aria-pressed={sort.key === column.key}
              title={`Sắp theo ${column.key === "turnover" ? "giá trị khớp lệnh" : column.label}`}
              onClick={() => {
                // bấm lại thì đảo chiều; cột chữ bắt đầu từ A, cột số bắt đầu từ lớn nhất
                const descending = sort.key === column.key ? !sort.descending : column.key !== "symbol";
                setSort({ key: column.key, descending });
                fromTop();
              }}
            >
              {column.label}
              {sort.key === column.key && (sort.descending ? " ↓" : " ↑")}
            </button>
          ))}
        </div>
      </div>
      <div
        className="watchlist-body"
        ref={body}
        onScroll={(e) => {
          const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
          if (scrollTop + clientHeight > scrollHeight - 200 && visible.length < stocks.length) {
            setLimit(visible.length + PAGE);
          }
        }}
      >
        {renderGroup("Chỉ số", indices)}
        {renderGroup(`Cổ phiếu (${stocks.length})`, visible)}
        {indices.length + stocks.length === 0 && <p className="note">Chưa có mã nào khớp.</p>}
      </div>
      <p className="credit">
        Biểu đồ đường:{" "}
        <a className="credit-link" href="https://www.tradingview.com/" target="_blank" rel="noreferrer">
          TradingView Lightweight Charts
        </a>
      </p>
    </nav>
  );
}

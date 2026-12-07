"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { formatPercent, formatPrice, formatVolume, priceDirection } from "@/lib/format";
import { INDEX_SYMBOLS, type Quote } from "../types";
import { SyncButton } from "./sync-button";

export function Watchlist({ quotes, onNavigate }: { quotes: Quote[]; onNavigate: () => void }) {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const current = String(useParams().symbol ?? "").toUpperCase();
  const query = useSearchParams().toString();
  const href = (symbol: string) => `/${symbol}${query && `?${query}`}`;

  const term = search.trim().toUpperCase();
  const matches = quotes.filter((q) => q.symbol.includes(term));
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
                <span className={`chip ${priceDirection(q.change_ratio)}`}>{formatPercent(q.change_ratio)}</span>
                <span className="volume">{formatVolume(q.volume)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    );

  return (
    <nav className="watchlist" aria-label="Bảng giá">
      <div className="watchlist-head">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            const first = matches.find((q) => q.symbol === term) ?? matches[0];
            if (e.key !== "Enter" || !term || !first) return;
            router.push(href(first.symbol));
            setSearch("");
            onNavigate();
          }}
          placeholder="Tìm hoặc thêm mã"
          aria-label="Tìm hoặc thêm mã"
          maxLength={10}
        />
        {canAdd && <SyncButton key={term} symbol={term} label={`Tải ${term} từ Fireant`} />}
        <div className="columns" aria-hidden="true">
          <span>Mã</span>
          <span>Giá</span>
          <span>+/-</span>
          <span>KL</span>
        </div>
      </div>
      <div className="watchlist-body">
        {renderGroup(
          "Chỉ số",
          matches.filter((q) => INDEX_SYMBOLS.includes(q.symbol)),
        )}
        {renderGroup(
          "Cổ phiếu",
          matches.filter((q) => !INDEX_SYMBOLS.includes(q.symbol)),
        )}
        {matches.length === 0 && <p className="note">Chưa có mã nào khớp.</p>}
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

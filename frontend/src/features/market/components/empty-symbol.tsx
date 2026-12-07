"use client";

import { SyncButton } from "./sync-button";
import { WatchlistToggle } from "./workspace-shell";

export function EmptySymbol({ symbol }: { symbol: string }) {
  return (
    <div className="center">
      <div className="corner">
        <WatchlistToggle />
      </div>
      <h1>Chưa có dữ liệu cho {symbol}</h1>
      <p>Tải nến ngày của mã này từ Fireant để xem biểu đồ.</p>
      <SyncButton key={symbol} symbol={symbol} label={`Tải ${symbol} từ Fireant`} />
    </div>
  );
}

// Khớp với backend/app/schemas/market.py
export type Quote = { symbol: string; close: number; volume: number; change: number; change_ratio: number };
export type DailyBar = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  turnover: number;
  /** giá tham chiếu; null nếu phiên đó chưa được đồng bộ lại */
  reference: number | null;
};

export type SyncResult = { symbol: string; count: number; first_date: string; last_date: string };

export type Point = { time: string; value: number };
export type Series = { name: string; bars: DailyBar[] };

export const INDEX_SYMBOLS = ["VNINDEX", "VN30"];

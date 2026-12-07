// Khớp với backend/app/schemas/market.py
export type Quote = {
  symbol: string;
  close: number;
  volume: number;
  change: number;
  change_ratio: number;
  /** giá trị khớp lệnh phiên cuối và trung bình 20 phiên, tính bằng đồng */
  turnover: number;
  average_turnover: number;
};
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
  average_price: number | null;
  /** dòng tiền tính bằng đồng, dương là mua ròng */
  foreign_net_value: number | null;
  foreign_room: number | null;
  proprietary_net_value: number | null;
  negotiated_value: number | null;
};

export type SyncResult = { symbol: string; count: number; first_date: string; last_date: string };

export type Point = { time: string; value: number };
export type Series = { name: string; bars: DailyBar[] };
/** Chỉ số đối chiếu chỉ cần giá đóng cửa, gửi ít cho trang nhẹ */
export type Close = Pick<DailyBar, "time" | "close">;
export type Benchmark = { name: string; bars: Close[] };

export const BENCHMARKS = ["VNINDEX", "VN30"];
export const INDEX_SYMBOLS = [...BENCHMARKS, "HNXINDEX"];

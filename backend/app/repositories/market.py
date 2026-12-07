"""Toàn bộ SQL của dữ liệu thị trường. Bảng `symbols` lưu một dòng cho mỗi mã mỗi phiên; schema ở `migrations/`."""

from datetime import date

from sqlalchemy import Connection, text

VALUE_COLUMNS = (
    "open",
    "high",
    "low",
    "close",
    "matched_volume",
    "matched_value",
    "adjustment_ratio",
    "reference_price",
    "average_price",
    "total_volume",
    "total_value",
    "negotiated_volume",
    "negotiated_value",
    "foreign_buy_volume",
    "foreign_buy_value",
    "foreign_sell_volume",
    "foreign_sell_value",
    "foreign_room",
    "buy_order_count",
    "buy_order_volume",
    "sell_order_count",
    "sell_order_volume",
    "proprietary_matched_net_value",
    "proprietary_negotiated_net_value",
    "proprietary_total_net_value",
    "price_unit",
)
COLUMNS = ("symbol_code", "date", *VALUE_COLUMNS)

# Ghi đè khi trùng: hệ số điều chỉnh của ngày cũ thay đổi sau mỗi lần chia cổ tức
UPSERT_DAILY_BARS = text(f"""
INSERT INTO symbols ({", ".join(COLUMNS)})
VALUES ({", ".join(f":{column}" for column in COLUMNS)})
ON CONFLICT (symbol_code, date) DO UPDATE SET
    {", ".join(f"{column} = excluded.{column}" for column in VALUE_COLUMNS)}""")

# Nhảy theo khóa chính để lấy 2 phiên cuối mỗi mã, không quét cả bảng.
# Thay đổi so với giá tham chiếu như bảng điện; thiếu thì lấy giá đóng cửa phiên trước
LIST_QUOTES = text("""
WITH RECURSIVE codes AS (
    (SELECT symbol_code FROM symbols ORDER BY symbol_code LIMIT 1)
    UNION ALL
    SELECT (SELECT symbol_code FROM symbols WHERE symbol_code > codes.symbol_code ORDER BY symbol_code LIMIT 1)
    FROM codes
    WHERE symbol_code IS NOT NULL
)
SELECT codes.symbol_code AS symbol, latest.close::float8 AS close, latest.volume::float8 AS volume,
       (latest.adjusted - base.previous)::float8 AS change,
       (latest.adjusted / nullif(base.previous, 0) - 1)::float8 AS change_ratio,
       coalesce(latest.turnover, 0)::float8 AS turnover, coalesce(liquidity.average, 0)::float8 AS average_turnover
FROM codes
CROSS JOIN LATERAL (
    SELECT date, close, matched_volume AS volume, matched_value AS turnover, close / adjustment_ratio AS adjusted,
           reference_price / adjustment_ratio AS reference
    FROM symbols
    WHERE symbol_code = codes.symbol_code
    ORDER BY date DESC
    LIMIT 1
) latest
CROSS JOIN LATERAL (
    SELECT coalesce(latest.reference, (
        SELECT close / adjustment_ratio FROM symbols
        WHERE symbol_code = codes.symbol_code AND date < latest.date
        ORDER BY date DESC
        LIMIT 1)) AS previous
) base
CROSS JOIN LATERAL (
    SELECT avg(matched_value) AS average
    FROM (SELECT matched_value FROM symbols WHERE symbol_code = codes.symbol_code ORDER BY date DESC LIMIT 20) recent
) liquidity
ORDER BY codes.symbol_code""")

# Giá và giá trị khớp lệnh chia cho adjustment_ratio, khối lượng và dòng tiền giữ nguyên.
# Làm tròn để trang nhẹ hơn. Bỏ phiên có giá 0 (nguồn không có giá), nếu không lợi suất thành chia cho 0.
LIST_DAILY_BARS = text("""
SELECT date AS time,
       round(open / adjustment_ratio, 4)::float8 AS open, round(high / adjustment_ratio, 4)::float8 AS high,
       round(low / adjustment_ratio, 4)::float8 AS low, round(close / adjustment_ratio, 4)::float8 AS close,
       matched_volume::float8 AS volume, round(matched_value / adjustment_ratio)::float8 AS turnover,
       round(reference_price / adjustment_ratio, 4)::float8 AS reference,
       round(average_price / adjustment_ratio, 4)::float8 AS average_price,
       round(foreign_buy_value - foreign_sell_value)::float8 AS foreign_net_value,
       foreign_room::float8 AS foreign_room,
       round(proprietary_total_net_value)::float8 AS proprietary_net_value,
       round(negotiated_value)::float8 AS negotiated_value
FROM symbols
WHERE symbol_code = :symbol
  AND least(open, high, low, close) > 0
  AND date >= coalesce(CAST(:start AS date), date)
  AND date <= coalesce(CAST(:end AS date), date)
ORDER BY date""")

SYMBOL_EXISTS = text("SELECT EXISTS (SELECT 1 FROM symbols WHERE symbol_code = :symbol)")


def upsert_daily_bars(connection: Connection, rows: list[dict]) -> None:
    connection.execute(UPSERT_DAILY_BARS, rows)


def list_quotes(connection: Connection) -> list[dict]:
    return [dict(row) for row in connection.execute(LIST_QUOTES).mappings()]


def symbol_exists(connection: Connection, symbol: str) -> bool:
    return connection.execute(SYMBOL_EXISTS, {"symbol": symbol}).scalar_one()


def list_daily_bars(connection: Connection, symbol: str, start: date | None, end: date | None) -> list[dict]:
    result = connection.execute(LIST_DAILY_BARS, {"symbol": symbol, "start": start, "end": end})
    return [dict(row) for row in result.mappings()]

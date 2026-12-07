"""Toàn bộ SQL của dữ liệu thị trường. Bảng `symbols` lưu một dòng cho mỗi mã mỗi phiên."""

from datetime import date

from sqlalchemy import Connection, text

CREATE_TABLE = text("""
CREATE TABLE IF NOT EXISTS symbols (
    symbol_code text NOT NULL,
    date        date NOT NULL,
    open        numeric,
    high        numeric,
    low         numeric,
    close       numeric,
    volume      numeric,
    value       numeric,
    adj_ratio   numeric,  -- hệ số điều chỉnh
    PRIMARY KEY (symbol_code, date)
)""")

# Ghi đè khi trùng: hệ số điều chỉnh của ngày cũ thay đổi sau mỗi lần chia cổ tức
UPSERT_DAILY_BARS = text("""
INSERT INTO symbols (symbol_code, date, open, high, low, close, volume, value, adj_ratio)
VALUES (:symbol_code, :date, :open, :high, :low, :close, :volume, :value, :adj_ratio)
ON CONFLICT (symbol_code, date) DO UPDATE SET
    open = excluded.open, high = excluded.high, low = excluded.low, close = excluded.close,
    volume = excluded.volume, value = excluded.value, adj_ratio = excluded.adj_ratio""")

LIST_QUOTES = text("""
SELECT symbol_code AS symbol, close::float8 AS close,
       (adjusted - previous)::float8 AS change, (adjusted / previous - 1)::float8 AS change_ratio
FROM (
    SELECT symbol_code, close, close / adj_ratio AS adjusted,
           lag(close / adj_ratio) OVER (PARTITION BY symbol_code ORDER BY date) AS previous,
           row_number() OVER (PARTITION BY symbol_code ORDER BY date DESC) AS newest
    FROM symbols
) ranked
WHERE newest = 1
ORDER BY symbol_code""")

# Giá và giá trị giao dịch (đồng) chia cho adj_ratio, khối lượng giữ nguyên
LIST_DAILY_BARS = text("""
SELECT date AS time,
       (open / adj_ratio)::float8 AS open, (high / adj_ratio)::float8 AS high,
       (low / adj_ratio)::float8 AS low, (close / adj_ratio)::float8 AS close,
       volume::float8 AS volume, (value / adj_ratio)::float8 AS turnover
FROM symbols
WHERE symbol_code = :symbol
  AND date >= coalesce(CAST(:start AS date), date)
  AND date <= coalesce(CAST(:end AS date), date)
ORDER BY date""")

SYMBOL_EXISTS = text("SELECT EXISTS (SELECT 1 FROM symbols WHERE symbol_code = :symbol)")


def create_tables(connection: Connection) -> None:
    connection.execute(CREATE_TABLE)


def upsert_daily_bars(connection: Connection, rows: list[dict]) -> None:
    connection.execute(UPSERT_DAILY_BARS, rows)


def list_quotes(connection: Connection) -> list[dict]:
    return [dict(row) for row in connection.execute(LIST_QUOTES).mappings()]


def symbol_exists(connection: Connection, symbol: str) -> bool:
    return connection.execute(SYMBOL_EXISTS, {"symbol": symbol}).scalar_one()


def list_daily_bars(connection: Connection, symbol: str, start: date | None, end: date | None) -> list[dict]:
    result = connection.execute(LIST_DAILY_BARS, {"symbol": symbol, "start": start, "end": end})
    return [dict(row) for row in result.mappings()]

from datetime import date

import requests

HISTORICAL_QUOTES_URL = "https://restv2.fireant.vn/symbols/{}/historical-quotes"
PAGE_SIZE = 1000


def create_session(token: str) -> requests.Session:
    session = requests.Session()
    session.headers["Authorization"] = f"Bearer {token.removeprefix('Bearer ').strip()}"
    return session


def fetch_daily_bars(session: requests.Session, symbol: str, start: date, end: date) -> list[dict]:
    rows, offset = {}, 0
    while True:
        response = session.get(
            HISTORICAL_QUOTES_URL.format(symbol),
            params={"startDate": start.isoformat(), "endDate": end.isoformat(), "offset": offset, "limit": PAGE_SIZE},
            timeout=30,
        )
        response.raise_for_status()
        page = response.json()
        seen = len(rows)
        for quote in page:
            day = quote["date"][:10]
            rows[day] = {
                "symbol_code": symbol,
                "date": day,
                "open": quote["priceOpen"],
                "high": quote["priceHigh"],
                "low": quote["priceLow"],
                "close": quote["priceClose"],
                # chỉ tính khớp lệnh, bỏ giao dịch thỏa thuận
                "volume": quote["dealVolume"],
                "value": quote["totalValue"] - quote["putthroughValue"],
                "adj_ratio": quote["adjRatio"],
                "reference": quote["priceBasic"] or None,  # giá tham chiếu
            }
        if len(rows) == seen:  # hết dữ liệu
            return list(rows.values())
        offset += len(page)

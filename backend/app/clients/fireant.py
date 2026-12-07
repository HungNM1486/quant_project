from datetime import date

import requests

HISTORICAL_QUOTES_URL = "https://restv2.fireant.vn/symbols/{}/historical-quotes"
PAGE_SIZE = 1000
# cột trong database: trường của Fireant, lưu nguyên giá trị nguồn
EXTRA_FIELDS = {
    "average_price": "priceAverage",
    "total_volume": "totalVolume",
    "total_value": "totalValue",
    "negotiated_volume": "putthroughVolume",
    "negotiated_value": "putthroughValue",
    "foreign_buy_volume": "buyForeignQuantity",
    "foreign_buy_value": "buyForeignValue",
    "foreign_sell_volume": "sellForeignQuantity",
    "foreign_sell_value": "sellForeignValue",
    "foreign_room": "currentForeignRoom",
    "buy_order_count": "buyCount",
    "buy_order_volume": "buyQuantity",
    "sell_order_count": "sellCount",
    "sell_order_volume": "sellQuantity",
    "proprietary_matched_net_value": "propTradingNetDealValue",
    "proprietary_negotiated_net_value": "propTradingNetPTValue",
    "proprietary_total_net_value": "propTradingNetValue",
    "price_unit": "unit",
}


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
            deal, total_value, put_value = quote["dealVolume"], quote["totalValue"], quote["putthroughValue"]
            # Có phiên totalValue đã không gồm thỏa thuận (vd 16/07/2025), trừ nữa sẽ sai hoặc âm
            if put_value <= total_value and abs(quote["totalVolume"] - deal - quote["putthroughVolume"]) < 1:
                total_value -= put_value
            rows[day] = {
                "symbol_code": symbol,
                "date": day,
                "open": quote["priceOpen"],
                "high": quote["priceHigh"],
                "low": quote["priceLow"],
                "close": quote["priceClose"],
                # chỉ tính khớp lệnh, bỏ giao dịch thỏa thuận
                "matched_volume": deal,
                "matched_value": total_value,
                "adjustment_ratio": quote["adjRatio"],
                "reference_price": quote["priceBasic"] or None,  # giá tham chiếu
                **{column: quote.get(field) for column, field in EXTRA_FIELDS.items()},
            }
        if len(rows) == seen:  # hết dữ liệu
            return list(rows.values())
        offset += len(page)

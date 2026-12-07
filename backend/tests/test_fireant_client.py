from datetime import date
from unittest.mock import Mock

from app.clients.fireant import fetch_daily_bars


def quote(day):
    return {
        "date": f"{day}T00:00:00",
        "priceOpen": 1,
        "priceHigh": 3,
        "priceLow": 0.5,
        "priceClose": 2,
        "totalVolume": 15,
        "dealVolume": 10,
        "totalValue": 28,
        "putthroughValue": 8,
        "adjRatio": 1,
        "priceBasic": 1.5,
    }


def test_fetch_daily_bars_reads_all_pages():
    pages = [[quote("2026-01-03"), quote("2026-01-02")], [quote("2026-01-01")], []]
    session = Mock()
    session.get.side_effect = [Mock(json=Mock(return_value=page)) for page in pages]

    rows = fetch_daily_bars(session, "HPG", date(2000, 1, 1), date(2026, 1, 3))

    assert [row["date"] for row in rows] == ["2026-01-03", "2026-01-02", "2026-01-01"]
    assert rows[0]["symbol_code"] == "HPG" and rows[0]["high"] == 3 and rows[0]["adj_ratio"] == 1
    assert rows[0]["reference"] == 1.5
    assert rows[0]["volume"] == 10 and rows[0]["value"] == 20  # không gồm thỏa thuận
    assert [call.kwargs["params"]["offset"] for call in session.get.call_args_list] == [0, 2, 3]

"""Chạy trên bảng tạm trong PostgreSQL: không đọc, không ghi dữ liệu thật. Cần `alembic upgrade head` trước."""

from unittest.mock import Mock

import pytest
import requests
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.clients.fireant import EXTRA_FIELDS
from app.config import Settings, get_settings
from app.database import get_connection, get_engine
from app.main import app
from app.repositories import market as repository


def bar(day, close, adj_ratio, reference=None):
    return {
        **dict.fromkeys(EXTRA_FIELDS),
        "symbol_code": "AAA",
        "date": day,
        "open": close,
        "high": close,
        "low": close,
        "close": close,
        "matched_volume": 10,
        "matched_value": 20,
        "adjustment_ratio": adj_ratio,
        "reference_price": reference,
    }


@pytest.fixture
def client():
    with get_engine().connect() as connection:
        # Bảng tạm che bảng thật trong phiên này. Commit ngay để rollback không làm lộ bảng thật.
        connection.execute(text("CREATE TEMP TABLE symbols (LIKE public.symbols INCLUDING ALL)"))
        connection.commit()
        try:
            repository.upsert_daily_bars(connection, [bar("2026-01-01", 20, 2), bar("2026-01-02", 11, 1)])
            connection.commit()
            app.dependency_overrides[get_connection] = lambda: connection
            app.dependency_overrides[get_settings] = lambda: Settings(database_url="unused", fireant_token="test")
            yield TestClient(app)
        finally:
            app.dependency_overrides.clear()
            connection.rollback()
            connection.execute(text("DROP TABLE pg_temp.symbols"))
            connection.commit()


def test_quotes_use_adjusted_prices(client):
    [quote] = client.get("/api/v1/quotes").json()
    assert quote["symbol"] == "AAA" and quote["close"] == 11 and quote["volume"] == 10
    assert quote["change_ratio"] == pytest.approx(0.1)  # chia tách 2:1 không bị tính là lỗ


def test_reference_price_wins_over_previous_close(client, monkeypatch):
    fake_fireant(monkeypatch, return_value=[bar("2026-01-05", 12, 1, reference=10)])
    client.post("/api/v1/symbols/AAA/bars/sync")

    [quote] = client.get("/api/v1/quotes").json()
    assert quote["change"] == 2 and quote["change_ratio"] == pytest.approx(0.2)
    assert [b["reference"] for b in client.get("/api/v1/symbols/AAA/bars").json()] == [None, None, 10]


def test_daily_bars_are_adjusted_and_filtered(client):
    bars = client.get("/api/v1/symbols/aaa/bars").json()
    assert [b["close"] for b in bars] == [10, 11]
    assert [b["turnover"] for b in bars] == [20, 20]  # tiền thật, không chia hệ số
    filtered = client.get("/api/v1/symbols/AAA/bars", params={"start": "2026-01-02"}).json()
    assert [b["time"] for b in filtered] == ["2026-01-02"]


def test_invalid_requests(client):
    assert client.get("/api/v1/symbols/ZZZ/bars").status_code == 404
    assert client.get("/api/v1/symbols/AAA/bars", params={"start": "abc"}).status_code == 422
    assert client.get("/health").json() == {"status": "ok"}


def fake_fireant(monkeypatch, **behaviour):
    fetch = Mock(**behaviour)
    monkeypatch.setattr("app.api.market.fetch_daily_bars", fetch)
    return fetch


def test_sync_stores_bars_without_duplicates(client, monkeypatch):
    fake_fireant(monkeypatch, return_value=[bar("2026-01-02", 12, 1), bar("2026-01-05", 13, 1)])

    response = client.post("/api/v1/symbols/aaa/bars/sync")

    assert response.json() == {"symbol": "AAA", "count": 2, "first_date": "2026-01-02", "last_date": "2026-01-05"}
    assert [b["close"] for b in client.get("/api/v1/symbols/AAA/bars").json()] == [10, 12, 13]


def test_sync_errors(client, monkeypatch):
    fake_fireant(monkeypatch, return_value=[])
    assert client.post("/api/v1/symbols/ZZZ/bars/sync").status_code == 404

    fake_fireant(monkeypatch, side_effect=requests.HTTPError(response=Mock(status_code=401)))
    response = client.post("/api/v1/symbols/AAA/bars/sync")
    assert response.status_code == 502 and "FIREANT_TOKEN" in response.json()["detail"]

    fake_fireant(monkeypatch, side_effect=requests.ConnectionError())
    assert client.post("/api/v1/symbols/AAA/bars/sync").status_code == 502

    fetch = fake_fireant(monkeypatch)
    assert client.post("/api/v1/symbols/a.b/bars/sync").status_code == 422
    app.dependency_overrides[get_settings] = lambda: Settings(database_url="unused", fireant_token="")
    assert client.post("/api/v1/symbols/AAA/bars/sync").status_code == 503
    fetch.assert_not_called()


def test_flows_liquidity_and_zero_price_sessions(client, monkeypatch):
    flows = {"foreign_buy_value": 30, "foreign_sell_value": 50, "proprietary_total_net_value": 7, "average_price": 12}
    fake_fireant(monkeypatch, return_value=[bar("2025-12-31", 0, 1), bar("2026-01-05", 12, 1) | flows])
    client.post("/api/v1/symbols/AAA/bars/sync")

    bars = client.get("/api/v1/symbols/AAA/bars").json()
    assert [b["time"] for b in bars] == ["2026-01-01", "2026-01-02", "2026-01-05"]  # bỏ phiên giá 0
    last = bars[-1]
    assert (last["foreign_net_value"], last["proprietary_net_value"], last["average_price"]) == (-20, 7, 12)
    assert bars[0]["foreign_net_value"] is None

    [quote] = client.get("/api/v1/quotes").json()
    assert quote["turnover"] == 20 and quote["average_turnover"] == 20

from datetime import date
from typing import Annotated

import requests
from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy import Connection

from app.clients.fireant import create_session, fetch_daily_bars
from app.config import Settings, get_settings
from app.database import get_connection
from app.repositories import market as repository
from app.schemas.market import DailyBar, Quote, SyncResult

router = APIRouter(tags=["market"])

# tải lại toàn bộ mỗi lần vì hệ số điều chỉnh của ngày cũ thay đổi sau mỗi đợt cổ tức
HISTORY_START = date(2000, 1, 1)

DatabaseConnection = Annotated[Connection, Depends(get_connection)]
AppSettings = Annotated[Settings, Depends(get_settings)]
SymbolPath = Annotated[str, Path(pattern="^[A-Za-z0-9]{1,10}$")]


@router.get("/quotes", response_model=list[Quote])
def list_quotes(connection: DatabaseConnection):
    return repository.list_quotes(connection)


@router.get("/symbols/{symbol}/bars", response_model=list[DailyBar])
def list_daily_bars(
    symbol: SymbolPath, connection: DatabaseConnection, start: date | None = None, end: date | None = None
):
    symbol = symbol.upper()
    if not repository.symbol_exists(connection, symbol):
        raise HTTPException(404, f"Không có mã {symbol}")
    return repository.list_daily_bars(connection, symbol, start, end)


@router.post("/symbols/{symbol}/bars/sync", response_model=SyncResult)
def sync_daily_bars(symbol: SymbolPath, connection: DatabaseConnection, settings: AppSettings):
    """Tải toàn bộ nến ngày của một mã từ Fireant và ghi vào database. Chạy lại không tạo dòng trùng."""
    symbol = symbol.upper()
    token = settings.fireant_token.get_secret_value()
    if not token:
        raise HTTPException(503, "FIREANT_TOKEN đang trống trong backend/.env")

    try:
        with create_session(token) as session:
            rows = fetch_daily_bars(session, symbol, HISTORY_START, date.today())
    except requests.HTTPError as error:
        status = error.response.status_code
        detail = f"Fireant trả về lỗi {status}"
        if status == 401:
            detail = "Fireant từ chối token: cập nhật FIREANT_TOKEN rồi khởi động lại server"
        raise HTTPException(502, detail) from error
    except requests.RequestException as error:
        raise HTTPException(502, "Không đọc được dữ liệu từ Fireant") from error
    if not rows:
        raise HTTPException(404, f"Fireant không có dữ liệu cho mã {symbol}")

    repository.upsert_daily_bars(connection, rows)
    connection.commit()
    days = [row["date"] for row in rows]
    return SyncResult(symbol=symbol, count=len(rows), first_date=min(days), last_date=max(days))

import datetime

from pydantic import BaseModel


class Quote(BaseModel):
    symbol: str
    close: float
    change: float | None  # None khi mã mới có một phiên
    change_ratio: float | None


class DailyBar(BaseModel):
    time: datetime.date
    open: float
    high: float
    low: float
    close: float
    volume: float
    turnover: float


class SyncResult(BaseModel):
    symbol: str
    count: int
    first_date: datetime.date
    last_date: datetime.date

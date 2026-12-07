import datetime

from pydantic import BaseModel


class Quote(BaseModel):
    symbol: str
    close: float
    volume: float
    change: float | None  # None khi mã mới có một phiên
    change_ratio: float | None
    turnover: float  # giá trị khớp lệnh phiên cuối (đồng)
    average_turnover: float  # trung bình 20 phiên cuối


class DailyBar(BaseModel):
    time: datetime.date
    open: float
    high: float
    low: float
    close: float
    volume: float
    turnover: float
    reference: float | None  # None khi dòng chưa được đồng bộ lại
    average_price: float | None
    foreign_net_value: float | None  # đồng, dương là khối ngoại mua ròng
    foreign_room: float | None
    proprietary_net_value: float | None  # đồng, có từ 25/12/2019
    negotiated_value: float | None  # giá trị thỏa thuận (đồng)


class SyncResult(BaseModel):
    symbol: str
    count: int
    first_date: datetime.date
    last_date: datetime.date

"""Đặt tên cột dễ hiểu và ghi chú thích cho từng cột."""

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None

RENAMES = {
    "reference": "reference_price",
    "price_average": "average_price",
    "adj_ratio": "adjustment_ratio",
    "unit": "price_unit",
    "volume": "matched_volume",
    "value": "matched_value",
    "putthrough_volume": "negotiated_volume",
    "putthrough_value": "negotiated_value",
    "buy_foreign_quantity": "foreign_buy_volume",
    "buy_foreign_value": "foreign_buy_value",
    "sell_foreign_quantity": "foreign_sell_volume",
    "sell_foreign_value": "foreign_sell_value",
    "current_foreign_room": "foreign_room",
    "buy_count": "buy_order_count",
    "buy_quantity": "buy_order_volume",
    "sell_count": "sell_order_count",
    "sell_quantity": "sell_order_volume",
    "prop_trading_net_deal_value": "proprietary_matched_net_value",
    "prop_trading_net_pt_value": "proprietary_negotiated_net_value",
    "prop_trading_net_value": "proprietary_total_net_value",
}
COMMENTS = {
    "symbol_code": "Mã chứng khoán",
    "date": "Ngày giao dịch",
    "open": "Giá mở cửa, chưa điều chỉnh",
    "high": "Giá cao nhất, chưa điều chỉnh",
    "low": "Giá thấp nhất, chưa điều chỉnh",
    "close": "Giá đóng cửa, chưa điều chỉnh",
    "reference_price": "Giá tham chiếu, chưa điều chỉnh",
    "average_price": "Giá trung bình trong phiên, chưa điều chỉnh",
    "adjustment_ratio": "Hệ số điều chỉnh: giá điều chỉnh = giá / hệ số",
    "price_unit": "Đơn vị của giá, tính bằng đồng (1000 = nghìn đồng)",
    "matched_volume": "Khối lượng khớp lệnh (cổ phiếu)",
    "matched_value": "Giá trị khớp lệnh (đồng)",
    "negotiated_volume": "Khối lượng thỏa thuận (cổ phiếu)",
    "negotiated_value": "Giá trị thỏa thuận (đồng)",
    "total_volume": "Tổng khối lượng do Fireant trả về, gồm thỏa thuận",
    "total_value": "Tổng giá trị do Fireant trả về (đồng)",
    "foreign_buy_volume": "Khối ngoại mua (cổ phiếu)",
    "foreign_buy_value": "Khối ngoại mua (đồng)",
    "foreign_sell_volume": "Khối ngoại bán (cổ phiếu)",
    "foreign_sell_value": "Khối ngoại bán (đồng)",
    "foreign_room": "Room còn lại cho khối ngoại (cổ phiếu)",
    "buy_order_count": "Số lệnh đặt mua",
    "buy_order_volume": "Khối lượng đặt mua (cổ phiếu)",
    "sell_order_count": "Số lệnh đặt bán",
    "sell_order_volume": "Khối lượng đặt bán (cổ phiếu)",
    "proprietary_matched_net_value": "Tự doanh mua ròng qua khớp lệnh (đồng)",
    "proprietary_negotiated_net_value": "Tự doanh mua ròng qua thỏa thuận (đồng)",
    "proprietary_total_net_value": "Tự doanh mua ròng tổng cộng (đồng)",
}


def upgrade() -> None:
    for old, new in RENAMES.items():
        op.alter_column("symbols", old, new_column_name=new)
    for column, comment in COMMENTS.items():
        op.execute(f"COMMENT ON COLUMN symbols.{column} IS '{comment}'")


def downgrade() -> None:
    for column in COMMENTS:
        op.execute(f"COMMENT ON COLUMN symbols.{column} IS NULL")
    for old, new in RENAMES.items():
        op.alter_column("symbols", new, new_column_name=old)

"""Lưu đủ các trường Fireant trả về, giữ nguyên giá trị nguồn."""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

COLUMNS = (
    "price_average",
    "total_volume",
    "total_value",
    "putthrough_volume",
    "putthrough_value",
    "buy_foreign_quantity",
    "buy_foreign_value",
    "sell_foreign_quantity",
    "sell_foreign_value",
    "current_foreign_room",
    "buy_count",
    "buy_quantity",
    "sell_count",
    "sell_quantity",
    "prop_trading_net_deal_value",
    "prop_trading_net_pt_value",
    "prop_trading_net_value",
    "unit",
)


def upgrade() -> None:
    op.execute("ALTER TABLE symbols " + ", ".join(f"ADD COLUMN {column} numeric" for column in COLUMNS))


def downgrade() -> None:
    op.execute("ALTER TABLE symbols " + ", ".join(f"DROP COLUMN {column}" for column in COLUMNS))

"""Tạo bảng symbols: một dòng cho mỗi mã mỗi phiên."""

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # IF NOT EXISTS: database do app tự tạo trước đây cũng chạy được, không cần `alembic stamp`
    op.execute("""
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
            reference   numeric,  -- giá tham chiếu, chưa điều chỉnh
            PRIMARY KEY (symbol_code, date)
        )""")
    op.execute("ALTER TABLE symbols ADD COLUMN IF NOT EXISTS reference numeric")


def downgrade() -> None:
    raise NotImplementedError("Không hạ cấp: sẽ xóa toàn bộ dữ liệu trong bảng symbols")

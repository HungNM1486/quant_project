"""Kết nối lấy từ DATABASE_URL như app. Migration viết tay bằng SQL, không autogenerate."""

from alembic import context

from app.database import get_engine

with get_engine().connect() as connection:
    context.configure(connection=connection)
    with context.begin_transaction():
        context.run_migrations()

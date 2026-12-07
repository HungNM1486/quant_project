from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Connection, Engine, create_engine, make_url

from app.config import get_settings


@lru_cache
def get_engine() -> Engine:
    url = make_url(get_settings().database_url).set(drivername="postgresql+psycopg")
    return create_engine(url, pool_pre_ping=True)


def get_connection() -> Iterator[Connection]:
    with get_engine().connect() as connection:
        yield connection

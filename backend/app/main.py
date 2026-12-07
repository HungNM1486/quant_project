from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api import market
from app.database import get_engine
from app.repositories.market import create_tables


@asynccontextmanager
async def lifespan(app: FastAPI):
    with get_engine().begin() as connection:
        create_tables(connection)
    yield


app = FastAPI(title="Quant API", version="0.1.0", lifespan=lifespan)
app.include_router(market.router, prefix="/api/v1")


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}

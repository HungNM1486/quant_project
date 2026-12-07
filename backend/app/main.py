from fastapi import FastAPI

from app.api import market

app = FastAPI(title="Quant API", version="0.1.0")
app.include_router(market.router, prefix="/api/v1")


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}

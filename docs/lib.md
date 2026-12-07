# Thư viện Python cho Quant (tổng hợp)

## 1. Nền tảng tính toán và dữ liệu

| Thư viện | Dùng để |
| --- | --- |
| `numpy`, `scipy` | Đại số tuyến tính, thống kê, tối ưu hóa, nội suy |
| `pandas` | Xử lý time series, resample, rolling, merge dữ liệu giá |
| `polars` | Thay thế pandas khi dữ liệu lớn: nhanh, lazy, đa luồng |
| `duckdb`, `pyarrow`, `parquet` | Lưu và truy vấn dữ liệu tick/OHLCV lớn dạng cột |
| `numba`, `cython` | Tăng tốc vòng lặp, backtest tự viết |
| `sqlalchemy`, `psycopg`, `redis` | Kết nối DB (Postgres/Timescale), cache |

## 2. Lấy dữ liệu thị trường

| Thư viện | Nguồn |
| --- | --- |
| `yfinance` | Yahoo Finance (miễn phí, chất lượng vừa phải) |
| `openbb` | Tổng hợp nhiều nguồn dữ liệu |
| `pandas-datareader`, `fredapi`, `nasdaq-data-link` | Dữ liệu vĩ mô, FRED, Nasdaq Data Link |
| `ccxt` | Crypto, hơn 100 sàn |
| `polygon-api-client`, `alpaca-py`, `databento` | Dữ liệu Mỹ chất lượng cao, tick/L2 |
| `vnstock` | Dữ liệu chứng khoán Việt Nam |

Với thị trường VN, bạn nên xem thêm API của các CTCK như SSI FastConnect và DNSE. Cả hai nên kiểm tra lại tài liệu hiện hành.

## 3. Phân tích kỹ thuật và feature

- `TA-Lib` (nhanh, nhiều chỉ báo, cần cài C library)
- `pandas-ta`, `ta`, `tsfresh` (tự động trích feature từ chuỗi thời gian)
- `tsfel` và `featuretools` (feature engineering)

## 4. Thống kê và Econometrics

| Thư viện | Dùng để |
| --- | --- |
| `statsmodels` | OLS, ARIMA, VAR, kiểm định ADF, cointegration, Granger |
| `arch` | GARCH, mô hình biến động |
| `linearmodels` | Panel regression, Fama-MacBeth |
| `pingouin` | Kiểm định thống kê tiện dụng |
| `filterpy`, `pykalman` | Kalman filter (pairs trading, ước lượng hedge ratio) |
| `hmmlearn` | Hidden Markov Model, nhận diện regime thị trường |

## 5. Machine Learning

- `scikit-learn`: pipeline, cross-validation, mô hình cơ bản
- `xgboost`, `lightgbm`, `catboost`: mô hình dạng cây, phổ biến nhất với dữ liệu bảng
- `pytorch`, `tensorflow`/`keras`: deep learning (LSTM, Transformer, TCN)
- `optuna`: tối ưu siêu tham số
- `shap`: giải thích mô hình
- `sktime`, `darts`, `statsforecast`: dự báo chuỗi thời gian
- `skfolio`: ML kết hợp portfolio

> **Lưu ý:** dùng `TimeSeriesSplit` hoặc purged/embargoed K-fold (theo López de Prado) thay cho K-fold thông thường để tránh rò rỉ dữ liệu.

## 6. Backtesting

| Thư viện | Đặc điểm |
| --- | --- |
| `vectorbt` (và vectorbt PRO) | Vector hóa, rất nhanh, hợp với quét tham số |
| `backtesting.py` | Nhẹ, dễ dùng, hợp với chiến lược đơn giản |
| `backtrader` | Event-driven, linh hoạt, cộng đồng lớn nhưng ít cập nhật |
| `zipline-reloaded` | Engine kiểu Quantopian, hợp với equities |
| `bt` | Backtest portfolio, rebalance |
| `nautilus_trader` | Hiệu năng cao (lõi Rust), từ backtest đến live |
| LEAN / QuantConnect | Nền tảng đầy đủ như đã nói ở trên |

## 7. Tối ưu danh mục và rủi ro

- `PyPortfolioOpt`, `riskfolio-lib`, `skfolio`: Markowitz, Black-Litterman, HRP, CVaR
- `cvxpy`: tối ưu lồi với ràng buộc tùy chỉnh
- `empyrical-reloaded`, `quantstats`, `pyfolio-reloaded`: Sharpe, Sortino, drawdown, tear sheet
- `alphalens-reloaded`: đánh giá chất lượng alpha factor (IC, quantile return)

## 8. Derivatives và định giá

- `QuantLib` (`QuantLib-Python`): định giá quyền chọn, trái phiếu, đường cong lãi suất
- `py_vollib`, `mibian`: Black-Scholes, implied vol
- `financepy`: định giá phái sinh nhẹ hơn QuantLib

## 9. Thực thi và giao dịch live

- `ib_async` (thay cho `ib_insync`): Interactive Brokers
- `alpaca-py`, `ccxt`, `python-binance`
- `FastAPI`, `APScheduler`, `celery`: dịch vụ, lập lịch, hàng đợi tác vụ
- `websockets`, `aiohttp`: stream dữ liệu real-time

## 10. Trực quan hóa

`matplotlib`, `seaborn`, `plotly`, `mplfinance`, `bokeh`, `streamlit`, `dash`

## 11. LLM và dữ liệu phi cấu trúc

Phần này liên quan nếu bạn làm hệ thống như chuyển ngôn ngữ tự nhiên thành quy tắc:

- `anthropic`, `openai`, `langchain`/`llama-index`: LLM
- `transformers`, `sentence-transformers`: embedding, FinBERT cho sentiment
- `pydantic`: ép LLM trả về cấu trúc có kiểm tra schema

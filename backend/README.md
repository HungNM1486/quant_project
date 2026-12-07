# Backend

FastAPI phục vụ dữ liệu thị trường và đồng bộ nến ngày từ Fireant.

```bash
uv sync                                  # cài thư viện
uv run uvicorn app.main:app --reload     # API, tài liệu ở http://127.0.0.1:8000/docs
curl -X POST http://127.0.0.1:8000/api/v1/symbols/HPG/bars/sync   # tải hoặc cập nhật nến một mã
uv run pytest                            # cần PostgreSQL đang chạy
uv run ruff check . && uv run ruff format --check .
```

Cấu hình đọc từ `backend/.env` (mẫu ở `.env.example`). Khi triển khai: `uv sync --no-default-groups`.

| Đường dẫn | Nội dung |
| --- | --- |
| `app/main.py` | khởi tạo FastAPI |
| `app/api/` | route HTTP |
| `app/schemas/` | kiểu dữ liệu trả về |
| `app/repositories/` | toàn bộ câu SQL |
| `app/clients/` | gọi dịch vụ ngoài (Fireant) |
| `app/config.py`, `app/database.py` | cấu hình và kết nối database |

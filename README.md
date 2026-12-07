# quant-project

Học và thực hành quant với dữ liệu cổ phiếu Việt Nam.

| Thư mục | Nội dung |
| --- | --- |
| [backend/](backend/README.md) | FastAPI đọc và đồng bộ nến ngày (Python, uv) |
| [frontend/](frontend/README.md) | bảng giá và biểu đồ (Next.js) |
| [docs/](docs/lib.md) | ghi chú |

## Chạy trên máy

Cần PostgreSQL, uv và Node.js 24. Cấu hình `DATABASE_URL` và `FIREANT_TOKEN` đặt trong `backend/.env`
(mẫu ở `backend/.env.example`).

```bash
# terminal 1
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload

# terminal 2
cd frontend
npm install
npm run dev                 # http://localhost:3000
```

Đồng bộ nến một mã (lần đầu hoặc khi cần dữ liệu mới), bằng lệnh sau hoặc tại http://127.0.0.1:8000/docs:

```bash
curl -X POST http://127.0.0.1:8000/api/v1/symbols/HPG/bars/sync
```

API chưa có đăng nhập, chỉ chạy trên máy cá nhân.

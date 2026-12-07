# Frontend

Next.js (App Router) hiển thị bảng giá và biểu đồ. Cần backend đang chạy.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm test && npm run typecheck && npm run lint
```

| Đường dẫn | Nội dung |
| --- | --- |
| `src/app/` | route, layout, CSS chung |
| `src/features/market/` | gọi API, kiểu dữ liệu, tính toán và component của phần thị trường |
| `src/lib/` | tiện ích dùng chung |

Quy ước: tên file `kebab-case`, component `PascalCase`, hàm `camelCase`.

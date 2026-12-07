"use client";

export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <main role="alert" className="error-page">
      <h2>Không hiển thị được trang</h2>
      <pre>{error.message}</pre>
      <p>Nếu lỗi do không kết nối được backend, chạy lệnh sau trong thư mục backend rồi thử lại:</p>
      <pre>uv run uvicorn app.main:app --reload</pre>
      <button type="button" onClick={() => retry()}>
        Thử lại
      </button>
    </main>
  );
}

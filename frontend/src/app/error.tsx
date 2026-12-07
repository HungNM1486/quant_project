"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main role="alert" className="error-page">
      <h2>Không lấy được dữ liệu</h2>
      <p>Hãy chạy backend trong thư mục backend, rồi thử lại:</p>
      <pre>uv run uvicorn app.main:app --reload</pre>
      <button type="button" onClick={() => retry()}>
        Thử lại
      </button>
    </main>
  );
}

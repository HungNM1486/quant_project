// Chỉ gọi ở server của Next.js, nên backend không cần mở CORS.
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api/v1${path}`, { cache: "no-store", ...init });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(typeof body?.detail === "string" ? body.detail : `API trả về ${response.status} cho ${path}`);
  }
  return response.json();
}

export const apiGet = <T>(path: string) => request<T>(path, {});
export const apiPost = <T>(path: string) => request<T>(path, { method: "POST" });

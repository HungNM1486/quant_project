"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { postSyncDailyBars } from "./api";

export type SyncState = { ok: boolean; message: string; symbol?: string } | null;

export async function syncSymbol(_previous: SyncState, formData: FormData): Promise<SyncState> {
  // Server Action là một endpoint công khai, nên kiểm tra đầu vào ở đây
  const symbol = String(formData.get("symbol") ?? "")
    .trim()
    .toUpperCase();
  if (!/^[A-Z0-9]{1,10}$/.test(symbol)) {
    return { ok: false, message: "Mã chỉ gồm chữ và số, tối đa 10 ký tự." };
  }

  try {
    const result = await postSyncDailyBars(symbol);
    revalidatePath("/", "layout"); // bảng giá ở mọi trang đều đổi
    return { ok: true, symbol, message: `${symbol}: ${result.count} phiên, đến ${formatDate(result.last_date)}.` };
  } catch (error) {
    return { ok: false, message: error instanceof ApiError ? error.message : "Không kết nối được backend." };
  }
}

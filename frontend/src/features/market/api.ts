import { apiGet, apiPost } from "@/lib/api-client";
import type { DailyBar, Quote, SyncResult } from "./types";

export const getQuotes = () => apiGet<Quote[]>("/quotes");
export const getDailyBars = (symbol: string) => apiGet<DailyBar[]>(`/symbols/${encodeURIComponent(symbol)}/bars`);
export const postSyncDailyBars = (symbol: string) =>
  apiPost<SyncResult>(`/symbols/${encodeURIComponent(symbol)}/bars/sync`);

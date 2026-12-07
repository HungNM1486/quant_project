"use client";

import { useActionState } from "react";
import { syncSymbol } from "../actions";

/** Nút tải nến của một mã từ Fireant, kèm trạng thái và lỗi */
export function SyncButton({ symbol, label }: { symbol: string; label: string }) {
  const [state, formAction, pending] = useActionState(syncSymbol, null);

  return (
    <form action={formAction} className="sync">
      <input type="hidden" name="symbol" value={symbol} />
      <button type="submit" className="sync-button" disabled={pending}>
        {pending ? "Đang tải…" : label}
      </button>
      <span role="status" className={state && !state.ok ? "down" : undefined}>
        {!pending && state?.message}
      </span>
    </form>
  );
}

"use client";

import { createContext, useContext, useState } from "react";
import type { Quote } from "../types";
import { ChartIcon } from "./chart-icons";
import { Watchlist } from "./watchlist";

export type PanelTab = "compare" | "drawdown" | "returns";

type Workspace = {
  toggleWatchlist: () => void;
  // giữ ở đây để không bị đặt lại khi đổi mã
  panelTab: PanelTab;
  setPanelTab: (tab: PanelTab) => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
};

const WorkspaceContext = createContext<Workspace | null>(null);
export const useWorkspace = () => useContext(WorkspaceContext)!;

export const NARROW_SCREEN = "(max-width: 900px)";

export function WorkspaceShell({ quotes, children }: { quotes: Quote[]; children: React.ReactNode }) {
  // máy tính: bảng giá mở sẵn và thu gọn được; điện thoại: ngăn kéo đóng sẵn
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [panelTab, setPanelTab] = useState<PanelTab>("compare");
  const [panelOpen, setPanelOpen] = useState(true);

  const toggleWatchlist = () => {
    if (window.matchMedia(NARROW_SCREEN).matches) setDrawer(!drawer);
    else setCollapsed(!collapsed);
  };

  return (
    <WorkspaceContext value={{ toggleWatchlist, panelTab, setPanelTab, panelOpen, setPanelOpen }}>
      <div className="workspace" data-collapsed={collapsed} data-drawer={drawer}>
        <main className="stage">{children}</main>
        {drawer && (
          <button type="button" className="backdrop" aria-label="Đóng bảng giá" onClick={() => setDrawer(false)} />
        )}
        <Watchlist quotes={quotes} onNavigate={() => setDrawer(false)} />
      </div>
    </WorkspaceContext>
  );
}

export function WatchlistToggle() {
  const { toggleWatchlist } = useWorkspace();
  return (
    <button
      type="button"
      className="tv-icon"
      title="Bảng giá"
      aria-label="Ẩn hoặc hiện bảng giá"
      onClick={toggleWatchlist}
    >
      <ChartIcon name="list" />
    </button>
  );
}

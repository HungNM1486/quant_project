"use client";

import type { OverlayMode } from "klinecharts";
import { useState } from "react";
import { MAGNET_MODES, OVERLAY_GROUPS, OVERLAY_NAMES } from "../chart-tools";
import { ChartIcon } from "./chart-icons";

type Props = {
  magnet: OverlayMode;
  locked: boolean;
  hidden: boolean;
  onDraw: (tool: string) => void;
  onMagnet: (mode: OverlayMode) => void;
  onToggleLock: () => void;
  onToggleHidden: () => void;
  onClear: () => void;
};

const closeMenu = (element: HTMLElement) => {
  element.closest("details")!.open = false;
};

export function DrawingRail(props: Props) {
  // như TradingView: nút của nhóm nhớ công cụ dùng gần nhất
  const [recent, setRecent] = useState(() => OVERLAY_GROUPS.map((group) => group.tools[0]));

  return (
    <div className="tv-rail" role="toolbar" aria-label="Công cụ vẽ" aria-orientation="vertical">
      {OVERLAY_GROUPS.map((group, index) => (
        <div className="tv-group" key={group.label}>
          <button
            type="button"
            className="tv-icon"
            title={OVERLAY_NAMES[recent[index]]}
            aria-label={OVERLAY_NAMES[recent[index]]}
            onClick={() => props.onDraw(recent[index])}
          >
            <ChartIcon name={recent[index]} />
          </button>
          {group.tools.length > 1 && (
            <details name="tv-menu">
              <summary className="tv-more" title={group.label} aria-label={`Mở nhóm ${group.label}`}>
                <ChartIcon name="chevron" />
              </summary>
              <div className="tv-menu tv-menu-side">
                {group.tools.map((tool) => (
                  <button
                    type="button"
                    className="tv-item"
                    key={tool}
                    onClick={(e) => {
                      closeMenu(e.currentTarget);
                      setRecent(recent.map((value, i) => (i === index ? tool : value)));
                      props.onDraw(tool);
                    }}
                  >
                    <ChartIcon name={tool} />
                    {OVERLAY_NAMES[tool]}
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
      ))}

      <hr />

      <details name="tv-menu">
        <summary
          className="tv-icon"
          title={`Nam châm: ${MAGNET_MODES[props.magnet]}`}
          aria-label="Nam châm"
          data-active={props.magnet !== "normal"}
        >
          <ChartIcon name="magnet" />
        </summary>
        <div className="tv-menu tv-menu-side">
          {Object.entries(MAGNET_MODES).map(([mode, label]) => (
            <button
              type="button"
              className="tv-item"
              key={mode}
              aria-pressed={mode === props.magnet}
              onClick={(e) => {
                closeMenu(e.currentTarget);
                props.onMagnet(mode as OverlayMode);
              }}
            >
              Nam châm: {label}
            </button>
          ))}
        </div>
      </details>
      <button
        type="button"
        className="tv-icon"
        title="Khoá hình vẽ"
        aria-label="Khoá hình vẽ"
        aria-pressed={props.locked}
        onClick={props.onToggleLock}
      >
        <ChartIcon name={props.locked ? "lock" : "unlock"} />
      </button>
      <button
        type="button"
        className="tv-icon"
        title="Ẩn hình vẽ"
        aria-label="Ẩn hình vẽ"
        aria-pressed={props.hidden}
        onClick={props.onToggleHidden}
      >
        <ChartIcon name={props.hidden ? "eyeOff" : "eye"} />
      </button>
      <button type="button" className="tv-icon" title="Xoá hình vẽ" aria-label="Xoá hình vẽ" onClick={props.onClear}>
        <ChartIcon name="trash" />
      </button>
    </div>
  );
}

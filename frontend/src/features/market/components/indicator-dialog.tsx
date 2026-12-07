"use client";

import { type RefObject, useState } from "react";
import { INDICATOR_NAMES, PRICE_INDICATORS } from "../chart-tools";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  available: string[];
  selected: string[];
  onToggle: (name: string, checked: boolean) => void;
};

export function IndicatorDialog({ ref, available, selected, onToggle }: Props) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = available.filter((name) => `${name} ${INDICATOR_NAMES[name] ?? ""}`.toLowerCase().includes(query));

  const renderGroup = (title: string, names: string[]) =>
    names.length > 0 && (
      <fieldset>
        <legend>{title}</legend>
        {names.map((name) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={selected.includes(name)}
              onChange={(e) => onToggle(name, e.target.checked)}
            />
            <b>{name}</b> {INDICATOR_NAMES[name]}
          </label>
        ))}
      </fieldset>
    );

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: bàn phím đóng hộp thoại bằng Esc sẵn có của <dialog>
    <dialog
      ref={ref}
      className="tv-dialog"
      aria-label="Chỉ báo"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="tv-dialog-head">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm chỉ báo"
          aria-label="Tìm chỉ báo"
        />
        <h2>Chỉ báo</h2>
        <button type="button" className="tv-button" onClick={() => ref.current?.close()}>
          Đóng
        </button>
      </div>
      <div className="tv-dialog-body">
        {renderGroup(
          "Trên giá",
          matches.filter((n) => PRICE_INDICATORS.includes(n)),
        )}
        {renderGroup(
          "Khung riêng",
          matches.filter((n) => !PRICE_INDICATORS.includes(n)),
        )}
        {matches.length === 0 && <p className="note">Không có chỉ báo nào khớp.</p>}
      </div>
    </dialog>
  );
}

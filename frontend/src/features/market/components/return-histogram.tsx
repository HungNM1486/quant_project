"use client";

import { useState } from "react";
import { histogram } from "../stats";

const describeBucket = (from: number) =>
  from <= -10 ? "dưới -9%" : from >= 9 ? "từ 9% trở lên" : `${from}% đến ${from + 1}%`;

export function ReturnHistogram({ returns }: { returns: number[] }) {
  const [active, setActive] = useState<number | null>(null);
  const columns = histogram(returns);
  const top = Math.max(...columns.map((c) => c.count));
  const shown = columns.find((c) => c.from === active);

  return (
    <figure>
      <figcaption>
        <h2>Phân bố lợi suất ngày</h2>
        <p className="legend">
          {shown ? (
            <span>
              {describeBucket(shown.from)}: <b>{shown.count} phiên</b>
            </span>
          ) : (
            <span>{returns.length} phiên</span>
          )}
        </p>
      </figcaption>
      <div className="histogram">
        {columns.map((c) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: rê chuột chỉ bổ sung, title đã mang cùng thông tin
          <div
            key={c.from}
            onMouseEnter={() => setActive(c.from)}
            onMouseLeave={() => setActive(null)}
            title={`${describeBucket(c.from)}: ${c.count} phiên`}
          >
            <span className={c.from < 0 ? "down" : "up"} style={{ height: `${(c.count / top) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="axis">
        <span>{columns[0]?.from}%</span>
        <span>{(columns.at(-1)?.from ?? 0) + 1}%</span>
      </div>
    </figure>
  );
}

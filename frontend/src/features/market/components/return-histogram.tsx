"use client";

import { useState } from "react";
import { histogram } from "../stats";

type Column = ReturnType<typeof histogram>[number];

const describeBucket = ({ from, flat }: Column) => {
  if (flat) return "đứng giá";
  return from <= -10 ? "dưới -9%" : from >= 9 ? "từ 9% trở lên" : `${from}% đến ${from + 1}%`;
};
const key = (column: Column) => (column.flat ? "flat" : String(column.from));

export function ReturnHistogram({ returns }: { returns: number[] }) {
  const [active, setActive] = useState<string | null>(null);
  const columns = histogram(returns);
  const top = Math.max(...columns.map((c) => c.count), 1);
  const shown = columns.find((c) => key(c) === active);
  const last = columns.at(-1)!;

  return (
    <figure>
      <figcaption>
        <h2>Phân bố lợi suất ngày</h2>
        <p className="legend">
          {shown ? (
            <span>
              {describeBucket(shown)}: <b>{shown.count} phiên</b>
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
            key={key(c)}
            onMouseEnter={() => setActive(key(c))}
            onMouseLeave={() => setActive(null)}
            title={`${describeBucket(c)}: ${c.count} phiên`}
          >
            <span
              className={c.flat ? "flat" : c.from < 0 ? "down" : "up"}
              style={{ height: `${(c.count / top) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="axis">
        <span>{columns[0].from}%</span>
        <span>{last.flat ? 0 : last.from + 1}%</span>
      </div>
    </figure>
  );
}

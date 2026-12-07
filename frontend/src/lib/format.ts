const decimal = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("vi-VN", { notation: "compact", maximumFractionDigits: 1 });

export const formatPrice = (value: number) => decimal.format(value);
export const formatVolume = (value: number) => compact.format(value);
export const formatSigned = (value: number) => (value > 0 ? "+" : "") + decimal.format(value);
export const formatPercent = (ratio: number) => `${formatSigned(ratio * 100)}%`;
const billions = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
/** đồng thành "1.234 tỷ" */
export const formatBillions = (dong: number) => `${billions.format(dong / 1e9)} tỷ`;
/** 2026-12-07 thành 07/12/2026 */
export const formatDate = (isoDate: string) => isoDate.split("-").reverse().join("/");

// quy ước bảng giá Việt Nam: xanh tăng, đỏ giảm, vàng đứng giá
export const priceDirection = (ratio: number) => (ratio > 0.00005 ? "up" : ratio < -0.00005 ? "down" : "flat");
